'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import axios from 'axios';
import Link from 'next/link';

export default function DashboardPage() {
    const [user, setUser] = useState(null);
    const [trips, setTrips] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to view this page.');
                router.push('/login');
                return;
            }

            try {
                // Fetch the user's profile data
                const profileRes = await axios.get('http://localhost:3000/api/profiles/me', {
                    headers: {
                        'x-auth-token': token,
                    },
                });
                setUser(profileRes.data);

                // Fetch the user's trips
                const tripsRes = await axios.get('http://localhost:3000/api/trips/me', {
                    headers: {
                        'x-auth-token': token,
                    },
                });
                setTrips(tripsRes.data);

            } catch (error) {
                console.error(error);
                localStorage.removeItem('token');
                toast.error('Your session has expired. Please log in again.');
                router.push('/login');
            }
        };

        fetchData();
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        toast.success('Logged out successfully!');
        router.push('/login');
    };

    if (!user) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-100">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-red-500 text-white font-semibold rounded-md hover:bg-red-600 transition duration-200"
                    >
                        Logout
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* User Profile Card */}
                    <div className="bg-blue-50 p-6 rounded-lg shadow-inner">
                        <h2 className="text-2xl font-semibold mb-4 text-blue-800">My Profile</h2>
                        <p className="text-lg"><strong>Name:</strong> {user.name || 'Not set'}</p>
                        <p className="text-lg"><strong>City:</strong> {user.city || 'Not set'}</p>
                        <p className="text-lg"><strong>Hobbies:</strong> {user.hobbies ? user.hobbies.join(', ') : 'Not set'}</p>
                        <p className="text-lg"><strong>Bio:</strong> {user.bio || 'Not set'}</p>
                        <Link href="/profile" className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                            Edit Profile
                        </Link>
                    </div>

                    {/* My Trips Card (Dynamic) */}
                    <div className="bg-green-50 p-6 rounded-lg shadow-inner">
                        <h2 className="text-2xl font-semibold mb-4 text-green-800">My Trips</h2>
                        {trips.length > 0 ? (
                            <>
                                <h3 className="text-xl font-medium text-gray-700 mb-2">
                                    Upcoming: {trips[0].destination}
                                </h3>
                                <p className="text-gray-600">
                                    {new Date(trips[0].start_date).toDateString()} - {new Date(trips[0].end_date).toDateString()}
                                </p>
                                <p className="mt-2 text-gray-700">{trips[0].description}</p>
                                <Link
                                    href="/trips"
                                    className="inline-block mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200"
                                >
                                    View All Trips
                                </Link>
                            </>
                        ) : (
                            <>
                                <p className="text-gray-600 mb-4">You have no trips planned yet.</p>
                                <Link
                                    href="/trips/new"
                                    className="inline-block px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-200"
                                >
                                    Plan a New Trip
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="bg-purple-50 p-6 rounded-lg shadow-inner">
                        <h2 className="text-2xl font-semibold mb-4 text-purple-800">Find Travel Buddies</h2>
                        <p>Find other travelers with similar interests and destinations.</p>
                        <Link
                            href="/matches"
                            className="inline-block mt-4 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition duration-200"
                        >
                            View Matches
                        </Link>
                    </div>

                    {/* New: Connection Requests Card */}
                    <div className="bg-yellow-50 p-6 rounded-lg shadow-inner">
                        <h2 className="text-2xl font-semibold mb-4 text-yellow-800">Connection Requests</h2>
                        <p>You have new requests to connect with other travelers.</p>
                        <Link
                            href="/requests"
                            className="inline-block mt-4 px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition duration-200"
                        >
                            View Requests
                        </Link>
                    </div>

                    {/* New: Sent Requests Card */}
                    <div className="bg-orange-50 p-6 rounded-lg shadow-inner">
                        <h2 className="text-2xl font-semibold mb-4 text-orange-800">Sent Requests</h2>
                        <p>View the status of the requests you've sent.</p>
                        <Link
                            href="/requests/sent"
                            className="inline-block mt-4 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-200"
                        >
                            View Sent Requests
                        </Link>
                    </div>

                    <div className="bg-indigo-50 p-6 rounded-lg shadow-inner">
    <h2 className="text-2xl font-semibold mb-4 text-indigo-800">My Connections</h2>
    <p>See all your accepted connections with other travelers.</p>
    <Link
        href="/connections"
        className="inline-block mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition duration-200"
    >
        View Connections
    </Link>
</div>

                </div>
            </div>
        </div>
    );
}