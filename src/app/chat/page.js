'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import io from 'socket.io-client';
import toast from 'react-hot-toast';

let socket;

export default function ChatPage() {
    const router = useRouter();
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [currentChatName, setCurrentChatName] = useState('');
    const [newMessage, setNewMessage] = useState('');
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const fetchConversations = async () => {
            try {
                const res = await axios.get('http://localhost:3000/api/messages/conversations', {
                    headers: { 'x-auth-token': token },
                });
                setConversations(res.data);
            } catch (err) {
                console.error(err);
                toast.error('Failed to load conversations.');
            }
        };

        const setupSocket = () => {
            socket = io('http://localhost:3000');

            socket.on('connect', () => {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                setUserId(decoded.userId || decoded.id);
                socket.emit('join', token);
            });

            socket.on('receiveMessage', (message) => {
                if (currentChatId && 
                    (message.sender_id === currentChatId || message.receiver_id === currentChatId)) {
                    setMessages(prev => [...prev, message]);
                }
            });

            socket.on('auth_error', (data) => {
                console.error(data.msg);
                toast.error(data.msg);
                socket.disconnect();
            });
        };

        fetchConversations();
        setupSocket();

        return () => {
            if (socket) socket.disconnect();
        };
    }, [router, currentChatId]);

    useEffect(() => {
        if (!currentChatId) return;

        const token = localStorage.getItem('token');
        const fetchMessages = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/messages/${currentChatId}`, {
                    headers: { 'x-auth-token': token },
                });
                setMessages(res.data);
            } catch (err) {
                console.error(err);
                toast.error('Failed to load messages.');
            }
        };
        fetchMessages();
    }, [currentChatId]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage || !currentChatId) return;

        const messageData = {
            receiverId: Number(currentChatId),
            content: newMessage,
        };

        socket.emit('sendMessage', messageData);
        setNewMessage('');
    };

    return (
        <div className="flex min-h-screen bg-gray-100 p-4">
            <div className="w-1/4 bg-white rounded-lg shadow-md mr-4 p-4">
                <h2 className="text-xl font-bold mb-4">Conversations</h2>
                {conversations.map(chat => (
                    <div
                        key={chat.userId}
                        className={`p-3 rounded-lg cursor-pointer mb-2 transition-colors ${currentChatId === chat.userId ? 'bg-blue-200' : 'bg-gray-100 hover:bg-gray-200'}`}
                        onClick={() => {
                            setCurrentChatId(chat.userId);
                            setCurrentChatName(chat.name);
                        }}
                    >
                        <p className="font-semibold">{chat.name}</p>
                    </div>
                ))}
            </div>

            <div className="w-3/4 flex flex-col bg-white rounded-lg shadow-md p-6">
                {currentChatId ? (
                    <>
                        <h2 className="text-xl font-bold border-b pb-2 mb-4">{currentChatName}</h2>
                        <div className="flex-1 overflow-y-auto space-y-4">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex ${msg.sender_id === userId ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`p-3 max-w-sm rounded-lg ${msg.sender_id === userId ? 'bg-blue-500 text-white' : 'bg-gray-300'}`}>
                                        <p>{msg.content}</p>
                                        <span className="text-xs mt-1 block opacity-75">
                                            {new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleSendMessage} className="mt-4 flex">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 border border-gray-300 rounded-l-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-r-lg transition-colors"
                            >
                                Send
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        <p>Select a conversation to start chatting.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
