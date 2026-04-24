import { Link } from 'react-router-dom';

export default function NavBar() {
    return (
        <nav className="bg-blue-600 p-4 text-white shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-xl font-bold">Pragyan AI-HMS</h1>
                <div className="space-x-4">
                    <Link to="/" className="hover:text-blue-200">Patient Panel</Link>
                    <Link to="/doctor" className="hover:text-blue-200">Doctor Panel</Link>
                    <Link to="/admin" className="hover:text-blue-200">Admin Panel</Link>
                </div>
            </div>
        </nav>
    );
}
