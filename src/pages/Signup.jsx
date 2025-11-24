import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { UserPlus, Mail, Lock, User, AlertCircle, CheckCircle, Mic } from 'lucide-react';
import { HeroGeometric } from '@/components/ui/shape-landing-hero';

const Signup = () => {
    const navigate = useNavigate();
    const { signUp } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        const { error } = await signUp(email, password, fullName);

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            setSuccess(true);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
            {/* Geometric Background */}
            <div className="fixed inset-0 z-0">
                <HeroGeometric badge="" title1="" title2="" />
            </div>

            <div className="max-w-md w-full relative z-10">
                {/* Logo Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-6">
                        <div className="w-14 h-14 bg-linear-to-br from-emerald-500/30 via-blue-500/30 to-purple-500/30 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/10">
                            <Mic size={28} className="text-emerald-400" />
                        </div>
                        <span className="text-2xl font-bold bg-linear-to-r from-white via-emerald-200 to-blue-200 bg-clip-text text-transparent">InterviewAI</span>
                    </div>
                    <h2 className="text-4xl font-bold mb-3 bg-linear-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">Create Account</h2>
                    <p className="text-slate-400 text-lg">Join to start your interview preparation journey.</p>
                </div>

                <Card>
                    {success ? (
                        <div className="text-center py-12 space-y-6">
                            <div className="relative inline-flex">
                                <div className="w-20 h-20 bg-linear-to-br from-emerald-500/30 to-green-500/30 rounded-full flex items-center justify-center mx-auto backdrop-blur-sm border border-emerald-500/30 animate-pulse">
                                    <CheckCircle size={40} className="text-emerald-400" />
                                </div>
                                <div className="absolute inset-0 bg-linear-to-br from-emerald-500/20 to-green-500/20 rounded-full blur-xl" />
                            </div>
                            <h3 className="text-2xl font-bold bg-linear-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">Check Your Email!</h3>
                            <p className="text-slate-400 leading-relaxed">
                                We've sent a verification link to <span className="text-emerald-400 font-semibold">{email}</span>.
                                Please check your inbox and click the link to verify your account.
                            </p>
                            <div className="pt-4">
                                <button
                                    onClick={() => navigate('/login')}
                                    className="bg-linear-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 shadow-lg shadow-gray-900/30 hover:shadow-gray-900/50 hover:scale-105 active:scale-95 border border-slate-600/50 hover:border-slate-500"
                                >
                                    Go to Login
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {error && (
                                    <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg flex items-center gap-2 text-sm">
                                        <AlertCircle size={16} /> {error}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                        <User size={16} /> Full Name
                                    </label>
                                    <div className="relative group">
                                        <input
                                            type="text"
                                            required
                                            className="w-full bg-slate-900/80 border border-slate-700/50 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all hover:border-slate-600 backdrop-blur-sm"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="Enter your full name"
                                        />
                                        <div className="absolute inset-0 rounded-xl bg-linear-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                        <Mail size={16} /> Email
                                    </label>
                                    <div className="relative group">
                                        <input
                                            type="email"
                                            required
                                            className="w-full bg-slate-900/80 border border-slate-700/50 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all hover:border-slate-600 backdrop-blur-sm"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@example.com"
                                        />
                                        <div className="absolute inset-0 rounded-xl bg-linear-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                        <Lock size={16} /> Password
                                    </label>
                                    <div className="relative group">
                                        <input
                                            type="password"
                                            required
                                            minLength={6}
                                            className="w-full bg-slate-900/80 border border-slate-700/50 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all hover:border-slate-600 backdrop-blur-sm"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                        />
                                        <div className="absolute inset-0 rounded-xl bg-linear-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
                                    </div>
                                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                                        <span className="w-1 h-1 bg-slate-600 rounded-full" />
                                        Minimum 6 characters
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-linear-to-r from-gray-700 via-gray-600 to-gray-700 hover:from-gray-600 hover:via-gray-500 hover:to-gray-600 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-900/30 hover:shadow-gray-900/50 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 border border-slate-600/50 hover:border-slate-500"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Creating Account...
                                        </>
                                    ) : (
                                        <>
                                            Create Account <UserPlus size={20} />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-6 pt-6 border-t border-white/10 text-center text-sm text-slate-400">
                                Already have an account?{' '}
                                <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                                    Sign in
                                </Link>
                            </div>
                        </>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default Signup;
