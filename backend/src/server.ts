import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import apiRoutes from './routes/api';
import { initDb } from './config/initDb';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet()); // Security headers
app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
});

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    await initDb();
});
