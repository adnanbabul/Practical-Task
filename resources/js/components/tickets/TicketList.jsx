import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

function TicketList() {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const response = await api.get('/tickets');
            console.log('Tickets API response:', response.data); // Debug log

            // Handle both paginated and non-paginated responses
            if (response.data.data) {
                setTickets(response.data.data); // Paginated response
            } else if (Array.isArray(response.data)) {
                setTickets(response.data); // Direct array response
            } else {
                setTickets([]);
            }
        } catch (error) {
            console.error('Failed to fetch tickets:', error);
            console.error('Error details:', error.response?.data);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'bg-red-100 text-red-800';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800';
            case 'resolved': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'low': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        const matchesFilter = filter === 'all' || ticket.status === filter;
        const matchesSearch = ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
                            ticket.description?.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Support Tickets</h1>
                <Link
                    to="/tickets/create"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                    Create New Ticket
                </Link>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Search tickets..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div>
                        <select
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Tickets List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                {filteredTickets.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No tickets found.</p>
                        <Link
                            to="/tickets/create"
                            className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                        >
                            Create Your First Ticket
                        </Link>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {filteredTickets.map((ticket) => (
                            <li key={ticket.id}>
                                <Link to={`/tickets/${ticket.id}`} className="block hover:bg-gray-50">
                                    <div className="px-4 py-4 sm:px-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center min-w-0 flex-1">
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium text-blue-600 truncate">
                                                        #{ticket.id} - {ticket.subject}
                                                    </p>
                                                    <p className="text-sm text-gray-500 truncate">
                                                        {ticket.category && (
                                                            <span className="mr-2">Category: {ticket.category}</span>
                                                        )}
                                        {user?.role === 'admin' && ticket.customer && (
                                            <span>Customer: {ticket.customer.name}</span>
                                        )}
                                                        {ticket.assigned_admin && (
                                                            <span className="ml-2">Assigned: {ticket.assigned_admin.name}</span>
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="ml-4 flex-shrink-0 flex space-x-2">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                                                        {ticket.status.replace('_', ' ')}
                                                    </span>
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(ticket.priority)}`}>
                                                        {ticket.priority}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="ml-4 flex-shrink-0 text-sm text-gray-500">
                                                {new Date(ticket.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                        {ticket.description && (
                                            <div className="mt-2">
                                                <p className="text-sm text-gray-600 line-clamp-2">
                                                    {ticket.description}
                                                </p>
                                            </div>
                                        )}
                                        {ticket.comments && ticket.comments.length > 0 && (
                                            <div className="mt-2">
                                                <p className="text-xs text-gray-500">
                                                    {ticket.comments.length} comment{ticket.comments.length !== 1 ? 's' : ''}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

export default TicketList;
