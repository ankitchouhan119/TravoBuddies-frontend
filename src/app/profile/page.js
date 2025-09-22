'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ProfilePage() {
    const [name, setName] = useState('');
    const [city, setCity] = useState('');
    const [hobbies, setHobbies] = useState('');
    const [bio, setBio] = useState('');
    const router = useRouter();

    useEffect(() => {
        // Check if a profile already exists and pre-fill the form
        const fetchProfile = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }
            try {
                const res = await axios.get('http://localhost:3000/api/profiles/me', {
                    headers: { 'x-auth-token': token },
                });
                const profileData = res.data;
                setName(profileData.name || '');
                setCity(profileData.city || '');
                setHobbies(profileData.hobbies ? profileData.hobbies.join(', ') : '');
                setBio(profileData.bio || '');
            } catch (error) {
                // Ignore 404, as it means no profile exists yet
                if (error.response?.status !== 404) {
                    console.error(error);
                    toast.error('Failed to load profile data.');
                }
            }
        };
        fetchProfile();
    }, [router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const formattedHobbies = hobbies.split(',').map(h => h.trim()).filter(h => h);

        try {
            await axios.post('http://localhost:3000/api/profiles', {
                name,
                city,
                hobbies: formattedHobbies,
                bio
            }, {
                headers: { 'x-auth-token': token },
            });
            toast.success('Profile saved successfully!');
            router.push('/dashboard');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Failed to save profile.');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4 sm:p-6">
            <div className="w-full max-w-lg p-8 rounded-lg shadow-xl bg-white">
                <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Create/Edit Profile</h2>
                <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name"
                        required
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        required
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="text"
                        value={hobbies}
                        onChange={(e) => setHobbies(e.target.value)}
                        placeholder="Hobbies (e.g., hiking, photography, cooking)"
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="A short bio about yourself"
                        rows="4"
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    ></textarea>
                    <button
                        type="submit"
                        className="w-full p-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-200"
                    >
                        Save Profile
                    </button>
                </form>
            </div>
        </div>
    );
}