export default function AdminDashboard() {
    return (
        <div className="max-w-4xl mx-auto mt-10 text-center">
            <h2 className="text-2xl font-bold mb-4">System Administration</h2>
            <p className="text-gray-600 mb-8">View system health, active agent states, and database logs here.</p>
            <div className="grid grid-cols-3 gap-4">
                <div className="p-6 bg-white shadow rounded-lg border">
                    <h3 className="text-xl font-bold text-green-500">System Status</h3>
                    <p>All Agents Online</p>
                </div>
                <div className="p-6 bg-white shadow rounded-lg border">
                    <h3 className="text-xl font-bold text-blue-500">PII Guard</h3>
                    <p>Active</p>
                </div>
                <div className="p-6 bg-white shadow rounded-lg border">
                    <h3 className="text-xl font-bold text-purple-500">DB Encryption</h3>
                    <p>AES-256 Enabled</p>
                </div>
            </div>
        </div>
    );
}
