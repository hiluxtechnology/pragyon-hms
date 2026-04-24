import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export class TriageAgent {
    static async analyze(symptoms: string) {
        const prompt = `You are a Senior Triage Nurse. Map symptoms to a medical specialty and risk level.
        If vague, ask one follow-up. Do NOT diagnose.
        Patient Symptoms: ${symptoms}`;

        const response = await ai.models.generateContent({
            model: 'gemini-1.5-pro',
            contents: prompt,
            config: {
                temperature: 0.1, // Hallucination control
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        specialty: { type: Type.STRING, description: "E.g., Cardiology, General" },
                        risk_level: { type: Type.STRING, description: "Low, Medium, High" },
                        flag_reason: { type: Type.STRING },
                        needs_more_info: { type: Type.BOOLEAN },
                        follow_up_question: { type: Type.STRING }
                    },
                    required: ["specialty", "risk_level", "needs_more_info"]
                }
            }
        });

        return JSON.parse(response.text() || "{}");
    }
}
