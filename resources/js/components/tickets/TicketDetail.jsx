import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import ChatFallback from './ChatFallback';

function TicketDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Chat state is now handled by ChatFallback component

    // Comment state
    const [newComment, setNewComment] = useState('');
    const [sendingComment, setSendingComment] = useState(false);

    // Update ticket state
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});

    useEffect(() => {
        fetchTicket();
    }, [id]);

    useEffect(() => {
        // Set up real-time listening for this ticket
        if (ticket) {
            // Initialize Echo if not already done
            if (window.initializeEcho) {
                window.initializeEcho();
            }

            if (window.Echo) {
                try {
                    const channel = window.Echo.private(`ticket.${ticket.id}`);

                    channel.listen('NewMessageEvent', (e) => {
                        console.log('New message received:', e);
                        setMessages(prev => [...prev, e]);
                    });

                    channel.listen('NewCommentEvent', (e) => {
                        console.log('New comment received:', e);
                        setTicket(prev => ({
                            ...prev,
                            comments: [...(prev.comments || []), e]
                        }));
                    });

                    return () => {
                        try {
                            window.Echo.leave(`ticket.${ticket.id}`);
                        } catch (error) {
                            console.error('Error leaving channel:', error);
                        }
                    };
                } catch (error) {
                    console.error('Error setting up real-time listeners:', error);
                }
            } else {
                console.warn('Echo not available for real-time features');
            }
        }
    }, [ticket]);

    const fetchTicket = async () => {
        try {
            const response = await api.get(`/tickets/${id}`);
            setTicket(response.data);
            setEditData({
                subject: response.data.subject,
                description: response.data.description,
                category: response.data.category,
                priority: response.data.priority,
                status: response.data.status,
                assigned_admin_id: response.data.assigned_admin_id
            });
        } catch (error) {
            setError('Failed to fetch ticket details');
            console.error('Error fetching ticket:', error);
        } finally {
            setLoading(false);
        }
    };

    const addComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSendingComment(true);
        try {
            const response = await api.post(`/tickets/${id}/comments`, {
                body: newComment
            });

            setTicket(prev => ({
                ...prev,
                comments: [...prev.comments, response.data]
            }));
            setNewComment('');
        } catch (error) {
            console.error('Failed to add comment:', error);
        } finally {
            setSendingComment(false);
        }
    };

    const updateTicket = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            Object.keys(editData).forEach(key => {
                if (editData[key] !== null && editData[key] !== undefined) {
                    formData.append(key, editData[key]);
                }
            });

            const response = await api.post(`/tickets/${id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setTicket(response.data);
            setIsEditing(false);
            alert('Ticket updated successfully!');
        } catch (error) {
            console.error('Failed to update ticket:', error);
            alert('Failed to update ticket: ' + (error.response?.data?.message || 'Unknown error'));
        }
    };

    const deleteTicket = async () => {
        if (!confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
            return;
        }

        try {
            await api.delete(`/tickets/${id}`);
            alert('Ticket deleted successfully!');
            navigate('/tickets');
        } catch (error) {
            console.error('Failed to delete ticket:', error);
            alert('Failed to delete ticket: ' + (error.response?.data?.message || 'Unknown error'));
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

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500 text-lg">{error || 'Ticket not found'}</p>
                <button
                    onClick={() => navigate('/tickets')}
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                >
                    Back to Tickets
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Ticket #{ticket.id}
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Created {new Date(ticket.created_at).toLocaleDateString()}
                    </p>
                </div>
                <div className="flex space-x-2">
                    {(user?.role === 'admin' || ticket.customer_id === user?.id) && (
                        <>
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm"
                            >
                                {isEditing ? 'Cancel Edit' : 'Edit Ticket'}
                            </button>
                            {user?.role === 'admin' && (
                                <button
                                    onClick={deleteTicket}
                                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm"
                                >
                                    Delete Ticket
                                </button>
                            )}
                        </>
                    )}
                    <button
                        onClick={() => navigate('/tickets')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                    >
                        Back to Tickets
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Ticket Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Ticket Info */}
                    <div className="bg-white shadow rounded-lg p-6">
                        {isEditing ? (
                            <form onSubmit={updateTicket} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Subject</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                        value={editData.subject}
                                        onChange={(e) => setEditData({...editData, subject: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Description</label>
                                    <textarea
                                        rows={4}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                        value={editData.description}
                                        onChange={(e) => setEditData({...editData, description: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Category</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                        value={editData.category || ''}
                                        onChange={(e) => setEditData({...editData, category: e.target.value})}
                                        placeholder="e.g., Technical, Billing, General"
                                    />
                                </div>
                                <div className={`grid ${user?.role === 'admin' ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Priority</label>
                                        <select
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                            value={editData.priority}
                                            onChange={(e) => setEditData({...editData, priority: e.target.value})}
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                        </select>
                                    </div>
                                    {user?.role === 'admin' && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Status</label>
                                            <select
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                                value={editData.status}
                                                onChange={(e) => setEditData({...editData, status: e.target.value})}
                                            >
                                                <option value="open">Open</option>
                                                <option value="in_progress">In Progress</option>
                                                <option value="resolved">Resolved</option>
                                                <option value="closed">Closed</option>
                                            </select>
                                        </div>
                                    )}
                                </div>
                                {user?.role === 'admin' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Assigned Admin</label>
                                        <select
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                            value={editData.assigned_admin_id || ''}
                                            onChange={(e) => setEditData({...editData, assigned_admin_id: e.target.value || null})}
                                        >
                                            <option value="">Unassigned</option>
                                            <option value={user.id}>Assign to me</option>
                                        </select>
                                    </div>
                                )}
                                <div className="flex justify-end space-x-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="px-4 py-2 border border-gray-300 rounded-md text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div>
                                <h2 className="text-xl font-semibold mb-4">{ticket.subject}</h2>
                                <div className="flex space-x-4 mb-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                                        {ticket.status.replace('_', ' ')}
                                    </span>
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority}
                                    </span>
                                    {ticket.category && (
                                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                            {ticket.category}
                                        </span>
                                    )}
                                </div>
                                {ticket.description && (
                                    <div className="prose max-w-none">
                                        <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                                    </div>
                                )}
                                {ticket.attachment && (
                                    <div className="mt-4">
                                        <a
                                            href={`/storage/${ticket.attachment}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-500"
                                        >
                                            View Attachment
                                        </a>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Comments */}
                    <div className="bg-white shadow rounded-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Comments</h3>
                        <div className="space-y-4 mb-6">
                            {ticket.comments?.map((comment) => (
                                <div key={comment.id} className="border-l-4 border-blue-500 pl-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-medium text-gray-900">{comment.user?.name}</p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(comment.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                        {comment.user?.role === 'admin' && (
                                            <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                                                Admin
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 text-gray-700 whitespace-pre-wrap">{comment.body}</p>
                                    {comment.attachment && (
                                        <a
                                            href={`/storage/${comment.attachment}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-500 text-sm"
                                        >
                                            View Attachment
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Add Comment Form */}
                        <form onSubmit={addComment} className="space-y-4">
                            <textarea
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Add a comment..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                            />
                            <button
                                type="submit"
                                disabled={sendingComment || !newComment.trim()}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
                            >
                                {sendingComment ? 'Adding...' : 'Add Comment'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Real-time Chat */}
                <ChatFallback ticketId={id} user={user} />
            </div>
        </div>
    );
}

export default TicketDetail;
