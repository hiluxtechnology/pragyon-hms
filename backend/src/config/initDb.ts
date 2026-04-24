import { pool } from './db';

export const initDb = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS patients (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100)
            );
            CREATE TABLE IF NOT EXISTS doctors (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100),
                specialty VARCHAR(100)
            );
            CREATE TABLE IF NOT EXISTS slots (
                id SERIAL PRIMARY KEY,
                doctor_id INT REFERENCES doctors(id),
                start_time TIMESTAMP,
                is_booked BOOLEAN DEFAULT FALSE
            );
            CREATE TABLE IF NOT EXISTS chat_sessions (
                session_id VARCHAR(100) PRIMARY KEY,
                patient_id INT REFERENCES patients(id),
                current_step VARCHAR(50) DEFAULT 'TRIAGE',
                specialty_needed VARCHAR(100),
                selected_doctor_id INT
            );
            CREATE TABLE IF NOT EXISTS patient_context (
                id SERIAL PRIMARY KEY,
                patient_id INT REFERENCES patients(id),
                encrypted_summary TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            );
            CREATE TABLE IF NOT EXISTS appointments (
                id SERIAL PRIMARY KEY,
                patient_id INT REFERENCES patients(id),
                slot_id INT REFERENCES slots(id),
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);

        // Seed basic data if empty
        const docCheck = await pool.query('SELECT count(*) FROM doctors');
        if (parseInt(docCheck.rows[0].count) === 0) {
            await pool.query(`
                INSERT INTO patients (name) VALUES ('Test Patient');
                INSERT INTO doctors (name, specialty) VALUES ('Dr. Smith', 'Cardiology'), ('Dr. Adams', 'Neurology');
                INSERT INTO slots (doctor_id, start_time) VALUES 
                (1, NOW() + INTERVAL '1 day'), (1, NOW() + INTERVAL '1 day 2 hours'),
                (2, NOW() + INTERVAL '2 days');
            `);
            console.log("Database seeded successfully.");
        }
    } catch (err) {
        console.error("DB Init Error", err);
    }
};
