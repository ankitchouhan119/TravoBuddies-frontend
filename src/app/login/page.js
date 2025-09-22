'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Step 1: Login with credentials
            const res = await axios.post('http://localhost:3000/api/auth/login', {
                email,
                password,
            });

            const token = res.data.token;
            localStorage.setItem('token', token);
            
            // Step 2: Try to fetch the user's profile immediately
            try {
                await axios.get('http://localhost:3000/api/profiles/me', {
                    headers: {
                        'x-auth-token': token,
                    },
                });
                // If fetching profile is successful, redirect to the dashboard
                toast.success('Logged in successfully!');
                router.push('/dashboard');
            } catch (profileError) {
                // If profile is not found (404), redirect to the profile creation page
                if (profileError.response && profileError.response.status === 404) {
                    toast.success('Welcome! Please create your profile.');
                    router.push('/profile');
                } else {
                    // Handle other profile fetching errors
                    toast.error('Could not fetch profile. Please try again.');
                    console.error(profileError);
                    router.push('/login');
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Login failed.');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4 sm:p-6">
            <div className="w-full max-w-sm p-8 rounded-lg shadow-xl bg-white">
                <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Login</h2>
                <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        required
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                    />
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                        className="p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                    />
                    <button
                        type="submit"
                        className="w-full p-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-200"
                    >
                        Login
                    </button>
                </form>
                <div className="mt-6 text-center text-gray-600">
                    <p>Don't have an account? <Link href="/signup" className="text-blue-600 hover:underline">Sign up here</Link></p>
                </div>
            </div>
        </div>
    );
}