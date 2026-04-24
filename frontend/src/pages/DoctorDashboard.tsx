import { useEffect, useState } from 'react';

interface Appointment {
    appointment_id: number;
    patient_name: string;
    start_time: string;
    context: string;
}

export default function DoctorDashboard() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);

    useEffect(() => {
        fetch('http://localhost:3000/api/doctor/appointments')
            .then(res => res.json())
            .then(data => setAppointments(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="max-w-4xl mx-auto mt-10">
            <h2 className="text-2xl font-bold mb-6">Doctor's Schedule & Synthesis Panel</h2>
            <div className="grid gap-6">
                {appointments.length === 0 ? <p>No upcoming appointments.</p> : appointments.map(apt => (
                    <div key={apt.appointment_id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-semibold">{apt.patient_name}</h3>
                            <span className="text-gray-500">{new Date(apt.start_time).toLocaleString()}</span>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-md">
                            <h4 className="font-semibold text-blue-800 mb-2">AI Synthesized Context (Decrypted securely):</h4>
                            <p className="text-sm text-gray-700">{apt.context}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
