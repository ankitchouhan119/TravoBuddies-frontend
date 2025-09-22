'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/api/auth/signup', {
                email,
                password,
            });
            toast.success('Account created successfully! Please login.');
            router.push('/login');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.msg || 'Signup failed.');
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4 sm:p-6">
            <div className="w-full max-w-sm p-8 rounded-lg shadow-xl bg-white">
                <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Sign Up</h2>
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
                        Sign Up
                    </button>
                </form>
                <div className="mt-6 text-center text-gray-600">
                    <p>Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Login here</Link></p>
                </div>
            </div>
        </div>
    );
}