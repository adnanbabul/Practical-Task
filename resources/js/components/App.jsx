import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import Login from './auth/Login';
import Register from './auth/Register';
import Dashboard from './Dashboard';
import TicketList from './tickets/TicketList';
import TicketDetail from './tickets/TicketDetail';
import CreateTicket from './tickets/CreateTicket';
import Navbar from './layout/Navbar';

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
        </div>;
    }

    return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
        </div>;
    }

    return user ? <Navigate to="/dashboard" /> : children;
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="min-h-screen bg-gray-50">
                    <Routes>
                        <Route path="/login" element={
                            <PublicRoute>
                                <Login />
                            </PublicRoute>
                        } />
                        <Route path="/register" element={
                            <PublicRoute>
                                <Register />
                            </PublicRoute>
                        } />
                        <Route path="/*" element={
                            <ProtectedRoute>
                                <Navbar />
                                <main className="container mx-auto px-4 py-8">
                                    <Routes>
                                        <Route path="/dashboard" element={<Dashboard />} />
                                        <Route path="/tickets" element={<TicketList />} />
                                        <Route path="/tickets/create" element={<CreateTicket />} />
                                        <Route path="/tickets/:id" element={<TicketDetail />} />
                                        <Route path="/" element={<Navigate to="/dashboard" />} />
                                    </Routes>
                                </main>
                            </ProtectedRoute>
                        } />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
