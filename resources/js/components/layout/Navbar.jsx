import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'bg-blue-700' : 'hover:bg-blue-600';
    };

    const handleLogout = () => {
        logout();
    };

    return (
        <nav className="bg-blue-600 shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center py-4">
                    <div className="flex items-center space-x-4">
                        <Link to="/dashboard" className="text-white text-xl font-bold">
                            Practical Task
                        </Link>
                        <div className="hidden md:flex space-x-2">
                            <Link
                                to="/dashboard"
                                className={`text-white px-3 py-2 rounded-md text-sm font-medium ${isActive('/dashboard')}`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                to="/tickets"
                                className={`text-white px-3 py-2 rounded-md text-sm font-medium ${isActive('/tickets')}`}
                            >
                                Tickets
                            </Link>
                            <Link
                                to="/tickets/create"
                                className={`text-white px-3 py-2 rounded-md text-sm font-medium ${isActive('/tickets/create')}`}
                            >
                                New Ticket
                            </Link>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <span className="text-white text-sm">
                            Welcome, {user?.name}
                            {user?.role === 'admin' && (
                                <span className="ml-2 px-2 py-1 bg-yellow-500 text-yellow-900 text-xs rounded-full">
                                    Admin
                                </span>
                            )}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                <div className="md:hidden pb-4">
                    <div className="flex flex-col space-y-2">
                        <Link
                            to="/dashboard"
                            className={`text-white px-3 py-2 rounded-md text-sm font-medium ${isActive('/dashboard')}`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/tickets"
                            className={`text-white px-3 py-2 rounded-md text-sm font-medium ${isActive('/tickets')}`}
                        >
                            Tickets
                        </Link>
                        <Link
                            to="/tickets/create"
                            className={`text-white px-3 py-2 rounded-md text-sm font-medium ${isActive('/tickets/create')}`}
                        >
                            New Ticket
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
