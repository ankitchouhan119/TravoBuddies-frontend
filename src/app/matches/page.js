'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function MatchesPage() {
    const [matches, setMatches] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please log in to view matches.');
                router.push('/login');
                return;
            }

            try {
                // Fetch potential matches
                const matchesRes = await axios.get('http://localhost:3000/api/trips/matches', {
                    headers: { 'x-auth-token': token },
                });
                console.log("Fetched matches:", matchesRes.data);
                setMatches(matchesRes.data);

                // Fetch sent requests
                const sentRequestsRes = await axios.get('http://localhost:3000/api/requests/sent', {
                    headers: { 'x-auth-token': token },
                });
                console.log("Fetched sent requests:", sentRequestsRes.data);
                setSentRequests(sentRequestsRes.data);

            } catch (error) {
                console.error(error);
                toast.error('Failed to fetch data.');
            }
        };
        fetchData();
    }, [router]);

    const handleSendRequest = async (receiverId) => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('You must be logged in to send a request.');
            router.push('/login');
            return;
        }

        try {
            const res = await axios.post('http://localhost:3000/api/requests', { receiverId }, {
                headers: { 'x-auth-token': token },
            });

            console.log("Backend response:", res.data);

            if (!res.data || !res.data.request) {
                console.error("No request object returned from backend!");
                toast.error('Failed to send request: no request data.');
                return;
            }

            const newRequest = {
                ...res.data.request,
                receiver_id: Number(res.data.request.receiver_id), // normalize as number
            };

            setSentRequests(prev => {
                const updated = [...prev, newRequest];
                console.log("Updated sentRequests state:", updated);
                return updated;
            });

            toast.success('Connection request sent!');
        } catch (error) {
            console.error("Error sending request:", error);
            toast.error(error.response?.data?.msg || 'Failed to send request.');
        }
    };



    const getButtonState = (matchId) => {
    const numericMatchId = Number(matchId);

    // filter all requests for this receiverId
    const requestsForMatch = sentRequests
        .filter(req => Number(req.receiver_id) === numericMatchId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); // newest first

    const latestRequest = requestsForMatch[0]; // take the latest request
    console.log("Latest request for matchId", numericMatchId, ":", latestRequest);

    if (latestRequest) {
        if (latestRequest.status === 'pending') {
            return { text: 'Request Sent', disabled: true, className: 'bg-gray-400 cursor-not-allowed' };
        }
        if (latestRequest.status === 'rejected') {
            return { text: 'Send Request', disabled: false, className: 'bg-blue-600 hover:bg-blue-700' };
        }
        if (latestRequest.status === 'accepted') {
            return { text: 'Connected', disabled: true, className: 'bg-green-600 cursor-not-allowed' };
        }
    }

    return { text: 'Send Request', disabled: false, className: 'bg-blue-600 hover:bg-blue-700' };
};


    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Potential Travel Buddies</h1>

                {matches.length === 0 ? (
                    <div className="text-center p-8 bg-white rounded-lg shadow-md">
                        <p className="text-gray-600 text-lg">No matches found at the moment. Try adding more trips and hobbies!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {matches.map(match => {
                            const buttonState = getButtonState(match.user_id);
                            return (
                                <div key={match.user_id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                                    <h3 className="text-xl font-semibold mb-2 text-purple-800">{match.name || 'Traveler'}</h3>
                                    <p className="text-gray-600 mb-2">
                                        <span className="font-medium">Destination:</span> {match.destination}
                                    </p>
                                    <p className="text-gray-600 mb-2">
                                        <span className="font-medium">Dates:</span> {new Date(match.start_date).toDateString()} - {new Date(match.end_date).toDateString()}
                                    </p>
                                    <p className="text-gray-700">
                                        <span className="font-medium">Shared Hobbies:</span> {match.hobbies ? match.hobbies.join(', ') : 'None'}
                                    </p>
                                    <button
                                        onClick={() => handleSendRequest(match.user_id)}
                                        className={`mt-4 px-4 py-2 text-white rounded-md transition duration-200 ${buttonState.className}`}
                                        disabled={buttonState.disabled}
                                    >
                                        {buttonState.text}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
