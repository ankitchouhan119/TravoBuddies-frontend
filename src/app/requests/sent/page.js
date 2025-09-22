// src/app/requests/sent/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function SentRequestsPage() {
    const [sentRequests, setSentRequests] = useState([]);
    const router = useRouter();

    const fetchSentRequests = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please log in to view sent requests.');
            router.push('/login');
            return;
        }

        try {
            const res = await axios.get('http://localhost:3000/api/requests/sent', {
                headers: { 'x-auth-token': token },
            });
            setSentRequests(res.data);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Failed to fetch sent requests.');
        }
    };

    useEffect(() => {
        fetchSentRequests();
    }, []);

    const handleCancelRequest = async (requestId) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            await axios.delete(`http://localhost:3000/api/requests/${requestId}`, {
                headers: { 'x-auth-token': token },
            });
            toast.success('Request canceled successfully.');
            // Refresh the list
            fetchSentRequests();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Failed to cancel request.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Sent Requests</h1>

                {sentRequests.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded-lg shadow-md">
                        <p className="text-gray-600 text-lg">You have not sent any requests yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sentRequests.map(request => (
                            <div key={request.id} className="bg-white p-6 rounded-lg shadow-md">
                                <h3 className="text-xl font-semibold mb-2 text-blue-800">{request.name}</h3>
                                <p className="text-gray-600">Status: <span className="font-medium capitalize">{request.status}</span></p>
                                {request.status === 'pending' && (
                                    <button
                                        onClick={() => handleCancelRequest(request.id)}
                                        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-200"
                                    >
                                        Cancel Request
                                    </button>
                                )}
                                {request.status === 'accepted' && (
                                    <Link href={`/messages/${request.receiver_id}`} className="mt-4 inline-block px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200">
                                        Start Chat
                                    </Link>
                                )}
                                {request.status === 'rejected' && (
                                     <button disabled className="mt-4 px-4 py-2 bg-gray-400 text-white rounded-md cursor-not-allowed">
                                        Rejected
                                     </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}