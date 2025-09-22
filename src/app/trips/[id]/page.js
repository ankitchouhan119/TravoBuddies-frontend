'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function EditTripPage() {
    const [destination, setDestination] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [description, setDescription] = useState('');
    const router = useRouter();
    const { id } = useParams(); // Get the trip ID from the URL

    useEffect(() => {
        const fetchTrip = async () => {
            const token = localStorage.getItem('token');
            if (!token || !id) {
                toast.error('You must be logged in to edit a trip.');
                router.push('/login');
                return;
            }

            try {
                const res = await axios.get(`http://localhost:3000/api/trips/${id}`, {
                    headers: { 'x-auth-token': token },
                });
                const tripData = res.data;
                setDestination(tripData.destination);
                setStartDate(tripData.start_date.substring(0, 10));
                setEndDate(tripData.end_date.substring(0, 10));
                setDescription(tripData.description);
            } catch (error) {
                console.error(error);
                toast.error(error.response?.data?.msg || 'Failed to fetch trip details.');
                router.push('/trips');
            }
        };
        fetchTrip();
    }, [id, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            await axios.put(`http://localhost:3000/api/trips/${id}`, {
                destination,
                startDate,
                endDate,
                description,
            }, {
                headers: { 'x-auth-token': token },
            });
            toast.success('Trip updated successfully!');
            router.push('/trips');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Failed to update trip.');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4 sm:p-6">
            <div className="w-full max-w-lg p-8 rounded-lg shadow-xl bg-white">
                <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Edit Trip</h2>
                <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
                    <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="Destination"
                        required
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex space-x-4">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            required
                            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-1/2"
                        />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            required
                            className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-1/2"
                        />
                    </div>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your trip..."
                        rows="4"
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    ></textarea>
                    <button
                        type="submit"
                        className="w-full p-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-200"
                    >
                        Update Trip
                    </button>
                </form>
            </div>
        </div>
    );
}