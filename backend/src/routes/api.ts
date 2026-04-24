import { Router } from 'express';
import { Orchestrator } from '../services/orchestrator';
import { validateChat } from '../utils/validator';
import { upload } from '../middleware/upload';
import { AnalystAgent } from '../agents/analystAgent';
import { EncryptionService } from '../utils/encryption';
import { pool } from '../config/db';

const router = Router();

router.post('/chat', validateChat, async (req, res) => {
    try {
        const { session_id, patient_id, message } = req.body;
        const response = await Orchestrator.handleChat(session_id, patient_id, message);
        res.json(response);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Agent Orchestration Failed" });
    }
});

// Parallel Branch: File Upload
router.post('/upload', upload.single('document'), async (req, res) => {
    try {
        const { patient_id } = req.body;
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });

        // Run analysis in background (Parallel Execution)
        setTimeout(async () => {
            try {
                const summary = await AnalystAgent.analyzeDocument(req.file!.buffer, req.file!.mimetype);
                // Encrypt medical data before DB storage
                const encryptedData = EncryptionService.encrypt(summary);
                await pool.query('INSERT INTO patient_context (patient_id, encrypted_summary) VALUES ($1, $2)', [patient_id, encryptedData]);
                console.log("Background analysis complete and encrypted.");
            } catch (err) {
                console.error("Background Analyst Error:", err);
            }
        }, 0);

        res.json({ message: "Document uploaded successfully. Analyzing in background." });
    } catch (error) {
        res.status(500).json({ error: "Upload failed" });
    }
});

// Doctor Dashboard Endpoint
router.get('/doctor/appointments', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT a.id as appointment_id, p.name as patient_name, s.start_time, p.id as patient_id
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN slots s ON a.slot_id = s.id
            ORDER BY s.start_time ASC
        `);
        
        // Fetch and decrypt context for each patient
        const appointments = await Promise.all(result.rows.map(async (apt) => {
            const ctxRes = await pool.query('SELECT encrypted_summary FROM patient_context WHERE patient_id = $1 ORDER BY created_at DESC LIMIT 1', [apt.patient_id]);
            let context = "No recent records.";
            if (ctxRes.rows.length > 0) {
                context = EncryptionService.decrypt(ctxRes.rows[0].encrypted_summary);
            }
            return { ...apt, context };
        }));

        res.json(appointments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch appointments" });
    }
});

export default router;
