import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';

function ChatFallback({ ticketId, user }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);
    const messagesEndRef = useRef(null);
    const pollIntervalRef = useRef(null);

    useEffect(() => {
        fetchMessages();

        // Poll for new messages every 3 seconds as fallback
        pollIntervalRef.current = setInterval(fetchMessages, 3000);

        return () => {
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
            }
        };
    }, [ticketId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const response = await api.get(`/tickets/${ticketId}`);
            if (response.data.messages) {
                setMessages(response.data.messages);
            }
        } catch (error) {
            console.error('Failed to fetch messages:', error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setSendingMessage(true);
        try {
            const response = await api.post(`/tickets/${ticketId}/messages`, {
                body: newMessage
            });

            // Add message to local state immediately
            setMessages(prev => [...prev, response.data]);
            setNewMessage('');

            // Fetch fresh messages to ensure sync
            setTimeout(fetchMessages, 500);
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setSendingMessage(false);
        }
    };

    return (
        <div className="bg-white shadow rounded-lg p-6 h-fit">
            <h3 className="text-lg font-semibold mb-4">Live Chat</h3>

            {/* Messages */}
            <div className="h-64 overflow-y-auto border border-gray-200 rounded-md p-3 mb-4 space-y-2">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex ${message.sender?.id === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                                message.sender?.id === user?.id
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-900'
                            }`}
                        >
                            <p className="font-medium text-xs opacity-75 mb-1">
                                {message.sender?.name}
                                {message.sender?.role === 'admin' && ' (Admin)'}
                            </p>
                            <p className="whitespace-pre-wrap">{message.body}</p>
                            <p className="text-xs opacity-75 mt-1">
                                {new Date(message.created_at).toLocaleTimeString()}
                            </p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Send Message Form */}
            <form onSubmit={sendMessage} className="space-y-2">
                <textarea
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage(e);
                        }
                    }}
                />
                <button
                    type="submit"
                    disabled={sendingMessage || !newMessage.trim()}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
                >
                    {sendingMessage ? 'Sending...' : 'Send Message'}
                </button>
            </form>

            <p className="text-xs text-gray-500 mt-2">
                Messages refresh automatically every 3 seconds
            </p>
        </div>
    );
}

export default ChatFallback;
