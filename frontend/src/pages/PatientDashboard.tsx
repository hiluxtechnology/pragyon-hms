import Chat from '../components/Chat';

export default function PatientDashboard() {
    return (
        <div className="max-w-2xl mx-auto mt-10">
            <h2 className="text-2xl font-bold mb-4">Patient Consultation</h2>
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
                <Chat />
            </div>
        </div>
    );
}
