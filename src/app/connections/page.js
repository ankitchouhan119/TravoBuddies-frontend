// src/app/connections/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ConnectionsPage() {
    const [connections, setConnections] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const fetchConnections = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to view connections.');
                router.push('/login');
                return;
            }

            try {
                const res = await axios.get('http://localhost:3000/api/requests/connections', {
                    headers: { 'x-auth-token': token },
                });
                setConnections(res.data);
            } catch (error) {
                console.error(error);
                toast.error('Failed to fetch connections.');
            }
        };

        fetchConnections();
    }, [router]);

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Connections</h1>

                {connections.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded-lg shadow-md">
                        <p className="text-gray-600 text-lg">You don't have any accepted connections yet. Explore matches and send requests!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {connections.map(connection => (
                            <div key={connection.connected_user_id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                                <h3 className="text-xl font-semibold mb-2 text-green-800">{connection.name}</h3>
                                <p className="text-gray-600 mb-4">You are now connected!</p>
                                <Link href={`/chat?id=${connection.connected_user_id}&name=${connection.name}`}>
                                    <span className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition duration-200 cursor-pointer">
                                        Start Chatting
                                    </span>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}