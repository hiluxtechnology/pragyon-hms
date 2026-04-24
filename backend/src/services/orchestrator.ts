import { pool } from '../config/db';
import { PiiRedactor } from '../utils/piiRedactor';
import { TriageAgent } from '../agents/triageAgent';
import { SchedulingAgent } from '../agents/schedulingAgent';

export class Orchestrator {
    static async handleChat(session_id: string, patient_id: number, rawMessage: string) {
        // 1. Guard Layer
        const message = PiiRedactor.redact(rawMessage);

        // 2. Fetch State
        let session = await pool.query('SELECT * FROM chat_sessions WHERE session_id = $1', [session_id]);
        
        if (session.rows.length === 0) {
            await pool.query('INSERT INTO chat_sessions (session_id, patient_id) VALUES ($1, $2)', [session_id, patient_id]);
            session = await pool.query('SELECT * FROM chat_sessions WHERE session_id = $1', [session_id]);
        }

        const state = session.rows[0];

        // 3. Triage State
        if (state.current_step === 'TRIAGE') {
            const triageResult = await TriageAgent.analyze(message);
            
            if (triageResult.needs_more_info) {
                return { reply: triageResult.follow_up_question };
            }

            // Transition State
            await pool.query('UPDATE chat_sessions SET current_step = $1, specialty_needed = $2 WHERE session_id = $3', 
                ['SCHEDULING', triageResult.specialty, session_id]);
            
            return { reply: `I understand. Based on your symptoms, I am routing you to ${triageResult.specialty}. This is a ${triageResult.risk_level} priority. Let's find you a doctor. Please type "Show options".` };
        }

        // 4. Scheduling State
        if (state.current_step === 'SCHEDULING') {
            const scheduleResult = await SchedulingAgent.handle(message, state.specialty_needed);

            if (scheduleResult?.action === 'BOOK') {
                // Transaction: Lock Appointment
                const client = await pool.connect();
                try {
                    await client.query('BEGIN');
                    
                    // Check if slot is still free
                    const slotCheck = await client.query('SELECT is_booked FROM slots WHERE id = $1 FOR UPDATE', [scheduleResult.slot_id]);
                    if (slotCheck.rows[0].is_booked) {
                        await client.query('ROLLBACK');
                        return { reply: "Sorry, that slot was just taken. Please choose another." };
                    }

                    await client.query('UPDATE slots SET is_booked = TRUE WHERE id = $1', [scheduleResult.slot_id]);
                    const booking = await client.query('INSERT INTO appointments (patient_id, slot_id) VALUES ($1, $2) RETURNING id', [patient_id, scheduleResult.slot_id]);
                    
                    await client.query('UPDATE chat_sessions SET current_step = $1 WHERE session_id = $2', ['COMPLETE', session_id]);
                    
                    await client.query('COMMIT');
                    return { reply: `Confirmed! Booking ID #${booking.rows[0].id}. The doctor has been notified.` };
                } catch (e) {
                    await client.query('ROLLBACK');
                    throw e;
                } finally {
                    client.release();
                }
            }

            return { reply: scheduleResult?.message };
        }

        return { reply: "Your appointment is already booked. You can close this chat." };
    }
}
