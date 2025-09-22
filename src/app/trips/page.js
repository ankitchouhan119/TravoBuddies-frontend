'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function MyTripsPage() {
    const [trips, setTrips] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const fetchTrips = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to view your trips.');
                router.push('/login');
                return;
            }

            try {
                const res = await axios.get('http://localhost:3000/api/trips/me', {
                    headers: { 'x-auth-token': token },
                });
                setTrips(res.data);
            } catch (error) {
                console.error(error);
                toast.error(error.response?.data?.msg || 'Failed to fetch trips.');
            }
        };
        fetchTrips();
    }, [router]);

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">My Trips</h1>
                    <Link href="/trips/new" className="px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition duration-200">
                        Add New Trip
                    </Link>
                </div>

                {trips.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded-lg shadow-md">
                        <p className="text-gray-600 text-lg">You have no trips planned yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trips.map(trip => (
                            <div key={trip.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                                <h3 className="text-xl font-semibold mb-2 text-blue-800">{trip.destination}</h3>
                                <p className="text-gray-600 mb-2">{new Date(trip.start_date).toDateString()} - {new Date(trip.end_date).toDateString()}</p>
                                <p className="text-gray-700">{trip.description}</p>
                                
                                <Link
                                    href={`/trips/${trip.id}`}
                                    className="mt-4 px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 inline-block"
                                >
                                    Edit Trip
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}