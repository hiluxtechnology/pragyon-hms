import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const chatSchema = z.object({
    session_id: z.string().min(1),
    patient_id: z.number().int(),
    message: z.string().min(1).max(1000)
});

export const validateChat = (req: Request, res: Response, next: NextFunction) => {
    try {
        chatSchema.parse(req.body);
        next();
    } catch (e) {
        res.status(400).json({ error: "Invalid input payload" });
    }
};
