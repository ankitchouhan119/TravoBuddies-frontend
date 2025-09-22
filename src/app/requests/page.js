// src/app/requests/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function RequestsPage() {
    const [requests, setRequests] = useState([]);
    const router = useRouter();

    const fetchRequests = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please log in to view requests.');
            router.push('/login');
            return;
        }

        try {
            const res = await axios.get('http://localhost:3000/api/requests/pending', {
                headers: { 'x-auth-token': token },
            });
            setRequests(res.data);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Failed to fetch requests.');
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (requestId, status) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            await axios.put(`http://localhost:3000/api/requests/${requestId}`, { status }, {
                headers: { 'x-auth-token': token },
            });
            
            if (status === 'accepted') {
                toast.success('Request accepted! You can now message this user.');
                // You might want to redirect to the new messages page here
                // router.push(`/messages/${senderId}`);
            } else {
                toast.success('Request rejected.');
            }

            // Refresh the list of requests
            fetchRequests();

        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || `Failed to ${status} request.`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Connection Requests</h1>

                {requests.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded-lg shadow-md">
                        <p className="text-gray-600 text-lg">You have no pending connection requests.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {requests.map(request => (
                            <div key={request.id} className="bg-white p-6 rounded-lg shadow-md">
                                <h3 className="text-xl font-semibold mb-2 text-blue-800">{request.name}</h3>
                                <p className="text-gray-600 mb-2">{request.bio}</p>
                                <p className="text-gray-700">
                                    <span className="font-medium">Hobbies:</span> {request.hobbies ? request.hobbies.join(', ') : 'None'}
                                </p>
                                <div className="mt-4 flex space-x-2">
                                    <button
                                        onClick={() => handleAction(request.id, 'accepted')}
                                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200"
                                    >
                                        Accept
                                    </button>
                                    <button
                                        onClick={() => handleAction(request.id, 'rejected')}
                                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-200"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}