import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export class AnalystAgent {
    static async analyzeDocument(fileBuffer: Buffer, mimeType: string) {
        const prompt = `You are a Medical Data Analyst. Process this medical document.
        Extract: 1. Historical Trends 2. Abnormal Values (High/Low) 3. Key Medications.
        Redact any patient names or SSNs you find.
        Output a concise 3-sentence summary for the doctor.`;

        const response = await ai.models.generateContent({
            model: 'gemini-1.5-pro',
            contents: [
                prompt,
                { inlineData: { data: fileBuffer.toString("base64"), mimeType } }
            ],
            config: { temperature: 0.1 }
        });

        return response.text() || "Unable to analyze document.";
    }
}
