import { useState } from 'react';
import { Send, Paperclip } from 'lucide-react';

export default function Chat() {
    const [messages, setMessages] = useState<{role: string, text: string}[]>([{ role: 'system', text: "Hello! Please describe your symptoms." }]);
    const [input, setInput] = useState('');
    const [sessionId] = useState(`sess_${Math.floor(Math.random() * 10000)}`);
    const patientId = 1; // Mock logged-in patient

    const sendMessage = async () => {
        if (!input.trim()) return;
        
        const newMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, newMsg]);
        setInput('');

        try {
            const res = await fetch('http://localhost:3000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId, patient_id: patientId, message: newMsg.text })
            });
            const data = await res.json();
            setMessages(prev => [...prev, { role: 'system', text: data.reply }]);
        } catch (e) {
            console.error(e);
            setMessages(prev => [...prev, { role: 'system', text: "Network error occurred." }]);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setMessages(prev => [...prev, { role: 'system', text: `Uploading ${file.name}...` }]);

        const formData = new FormData();
        formData.append('document', file);
        formData.append('patient_id', patientId.toString());

        try {
            await fetch('http://localhost:3000/api/upload', {
                method: 'POST',
                body: formData
            });
            setMessages(prev => [...prev, { role: 'system', text: "File uploaded successfully. Our Analyst Agent is reviewing it in the background for your doctor." }]);
        } catch (err) {
            setMessages(prev => [...prev, { role: 'system', text: "File upload failed." }]);
        }
    };

    return (
        <div className="flex flex-col h-[500px]">
            <div className="flex-grow p-4 overflow-y-auto bg-gray-50 space-y-4">
                {messages.map((m, idx) => (
                    <div key={idx} className={`p-3 rounded-lg w-3/4 ${m.role === 'user' ? 'bg-blue-500 text-white self-end ml-auto' : 'bg-gray-200 text-gray-800'}`}>
                        {m.text}
                    </div>
                ))}
            </div>
            <div className="p-4 bg-white border-t flex items-center gap-2">
                <label className="cursor-pointer text-gray-500 hover:text-blue-500">
                    <Paperclip size={24} />
                    <input type="file" className="hidden" onChange={handleFileUpload} accept="application/pdf,image/*" />
                </label>
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-grow p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Type your symptoms..."
                />
                <button onClick={sendMessage} className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600">
                    <Send size={20} />
                </button>
            </div>
        </div>
    );
}
