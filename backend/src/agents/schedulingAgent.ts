import { GoogleGenAI } from '@google/genai';
import { pool } from '../config/db';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export class SchedulingAgent {
    static async handle(message: string, specialty: string) {
        // RAG/DB Retrieval: Find slots based on specialty
        const slotsRes = await pool.query(`
            SELECT s.id as slot_id, d.name as doctor_name, s.start_time 
            FROM slots s JOIN doctors d ON s.doctor_id = d.id 
            WHERE d.specialty = $1 AND s.is_booked = FALSE
        `, [specialty]);

        const dbContext = JSON.stringify(slotsRes.rows);

        const prompt = `You are a Medical Receptionist.
        Available Slots Database JSON: ${dbContext}
        Patient Message: "${message}"
        
        Task: 
        1. If the patient is asking for options, present the available slots clearly and warmly.
        2. If the patient has selected a slot, output STRICTLY a JSON object with {"booked_slot_id": <id>}. Do not include markdown or other text.
        3. Do NOT hallucinate slots not in the Database.`;

        const response = await ai.models.generateContent({
            model: 'gemini-1.5-pro',
            contents: prompt,
            config: { temperature: 0.1 } // Grounded response
        });

        const text = response.text() || "";
        
        try {
            // Attempt to parse if the agent decided to book
            const parsed = JSON.parse(text);
            if (parsed.booked_slot_id) return { action: 'BOOK', slot_id: parsed.booked_slot_id };
        } catch(e) {
            // It's a regular chat response
            return { action: 'CHAT', message: text };
        }
    }
}
