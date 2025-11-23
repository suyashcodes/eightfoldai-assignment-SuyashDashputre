import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabase';
import { 
    TrendingUp, Target, Award, Clock, PlayCircle, 
    ChevronRight, X, MessageSquare, Calendar, LogOut 
} from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, signOut } = useAuth();
    const [interviews, setInterviews] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState(null);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchDashboardData();
    }, [user]);

    const fetchDashboardData = async () => {
        try {
            // Fetch all interviews
            const { data: interviewsData, error: interviewsError } = await supabase
                .from('interviews')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (interviewsError) throw interviewsError;

            setInterviews(interviewsData || []);

            // Calculate stats
            const completedInterviews = interviewsData?.filter(i => i.status === 'completed') || [];
            const totalScore = completedInterviews.reduce((sum, i) => sum + (i.overall_score || 0), 0);
            const avgScore = completedInterviews.length > 0 ? Math.round(totalScore / completedInterviews.length) : 0;
            const bestScore = completedInterviews.length > 0 ? Math.max(...completedInterviews.map(i => i.overall_score || 0)) : 0;
            const totalQuestions = completedInterviews.reduce((sum, i) => sum + (i.question_count || 0), 0);

            // Get unique recent roles (last 5)
            const recentRoles = [];
            const seenRoles = new Set();
            
            for (const interview of interviewsData || []) {
                const roleKey = `${interview.role}-${interview.industry}-${interview.experience}`;
                if (!seenRoles.has(roleKey) && interview.role) {
                    seenRoles.add(roleKey);
                    recentRoles.push({
                        role: interview.role,
                        industry: interview.industry || interview.category,
                        experience: interview.experience,
                        jobDescription: interview.job_description,
                        lastPracticed: interview.created_at
                    });
                    if (recentRoles.length >= 5) break;
                }
            }

            setStats({
                total: interviewsData?.length || 0,
                completed: completedInterviews.length,
                averageScore: avgScore,
                bestScore: bestScore,
                totalQuestions: totalQuestions,
                recentRoles: recentRoles
            });

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
                <div className="text-white">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-4 py-8">
                
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold mb-1">Welcome back, {user?.email?.split('@')[0]}!</h1>
                        <p className="text-gray-400">Track your interview practice progress</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>

                {/* Stats Cards */}
                {stats && stats.total > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <StatCard
                            icon={Target}
                            label="Total Interviews"
                            value={stats.total}
                            color="gray"
                        />
                        <StatCard
                            icon={Award}
                            label="Average Score"
                            value={`${stats.averageScore}/10`}
                            color="emerald"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Best Score"
                            value={`${stats.bestScore}/10`}
                            color="slate"
                        />
                        <StatCard
                            icon={MessageSquare}
                            label="Questions Answered"
                            value={stats.totalQuestions}
                            color="zinc"
                        />
                    </div>
                ) : null}

                {/* Start New Interview CTA */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/setup')}
                    className="w-full mb-8 p-6 bg-gradient-to-r from-gray-700 to-gray-800 rounded-2xl shadow-lg shadow-gray-900/50 hover:shadow-gray-900/70 transition-all flex items-center justify-between"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                            <PlayCircle size={24} />
                        </div>
                        <div className="text-left">
                            <h3 className="text-xl font-semibold">Start New Interview</h3>
                            <p className="text-sm text-white/80">Practice and improve your skills</p>
                        </div>
                    </div>
                    <ChevronRight size={24} />
                </motion.button>

                {/* Recent Roles - Quick Restart */}
                {stats?.recentRoles && stats.recentRoles.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-bold mb-4">Recent Practice Roles</h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {stats.recentRoles.map((roleData, idx) => (
                                <motion.button
                                    key={idx}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        // Navigate to setup with pre-filled data
                                        navigate('/setup', { 
                                            state: { 
                                                prefill: {
                                                    role: roleData.role,
                                                    industry: roleData.industry,
                                                    experience: roleData.experience,
                                                    jobDescription: roleData.jobDescription
                                                }
                                            } 
                                        });
                                    }}
                                    className="p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-xl transition-all text-left"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-semibold text-white">{roleData.role}</h3>
                                        <ChevronRight size={18} className="text-gray-400" />
                                    </div>
                                    <p className="text-sm text-gray-400 mb-1">{roleData.industry}</p>
                                    <p className="text-xs text-gray-500">{roleData.experience}</p>
                                    <div className="mt-3 text-xs text-emerald-400 flex items-center gap-1">
                                        <PlayCircle size={14} />
                                        Practice Again
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Past Interviews */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-4">Your Interviews</h2>
                    
                    {interviews.length === 0 ? (
                        <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl">
                            <p className="text-gray-400 mb-4">No interviews yet</p>
                            <button
                                onClick={() => navigate('/setup')}
                                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all"
                            >
                                Start Your First Interview
                            </button>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {interviews.map((interview) => (
                                <InterviewCard
                                    key={interview.id}
                                    interview={interview}
                                    onClick={() => setSelectedInterview(interview)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Interview Detail Popup */}
            <InterviewDetailPopup
                interview={selectedInterview}
                onClose={() => setSelectedInterview(null)}
            />
        </div>
    );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
    const colorClasses = {
        gray: 'from-gray-700/40 to-gray-800/20 border-gray-600/30',
        emerald: 'from-emerald-600/30 to-emerald-900/10 border-emerald-700/30',
        slate: 'from-slate-700/40 to-slate-800/20 border-slate-600/30',
        zinc: 'from-zinc-700/40 to-zinc-800/20 border-zinc-600/30'
    };

    return (
        <div className={`p-4 bg-gradient-to-br ${colorClasses[color]} border rounded-xl backdrop-blur-sm`}>
            <Icon size={20} className="text-gray-400 mb-2" />
            <div className="text-2xl font-bold mb-1">{value}</div>
            <div className="text-sm text-gray-400">{label}</div>
        </div>
    );
};

// Interview Card Component
const InterviewCard = ({ interview, onClick }) => {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            onClick={onClick}
            className="p-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl cursor-pointer transition-all"
        >
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{interview.role}</h3>
                    <p className="text-sm text-gray-400">{interview.industry}</p>
                </div>
                {interview.overall_score && (
                    <div className="px-3 py-1 bg-gray-700/50 border border-gray-600/50 rounded-lg text-sm font-semibold">
                        {interview.overall_score}/10
                    </div>
                )}
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-400">
                <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>{formatDate(interview.created_at)}</span>
                </div>
                {interview.question_count > 0 && (
                    <div className="flex items-center gap-1">
                        <MessageSquare size={14} />
                        <span>{interview.question_count} questions</span>
                    </div>
                )}
            </div>

            <div className="mt-3 flex items-center text-sm text-gray-300 font-medium">
                View Details
                <ChevronRight size={16} className="ml-1" />
            </div>
        </motion.div>
    );
};

// Interview Detail Popup
const InterviewDetailPopup = ({ interview, onClose }) => {
    if (!interview) return null;

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-gray-900 border border-white/20 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">{interview.role}</h2>
                            <div className="flex items-center gap-4 text-sm text-gray-400">
                                <span>{interview.category}</span>
                                <span>•</span>
                                <span>{formatDate(interview.created_at)}</span>
                                <span>•</span>
                                <span>{formatTime(interview.created_at)}</span>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-lg transition-all"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6">
                        {/* Scores */}
                        {interview.overall_score && (
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold mb-3">Performance Scores</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="p-4 bg-gray-700/30 border border-gray-600/50 rounded-lg text-center">
                                        <div className="text-3xl font-bold text-gray-200">{interview.overall_score}</div>
                                        <div className="text-sm text-gray-400">Overall</div>
                                    </div>
                                    {interview.communication_score && (
                                        <div className="p-4 bg-emerald-600/20 border border-emerald-700/40 rounded-lg text-center">
                                            <div className="text-3xl font-bold text-emerald-400">{interview.communication_score}</div>
                                            <div className="text-sm text-gray-400">Communication</div>
                                        </div>
                                    )}
                                    {interview.technical_score && (
                                        <div className="p-4 bg-slate-700/30 border border-slate-600/50 rounded-lg text-center">
                                            <div className="text-3xl font-bold text-slate-200">{interview.technical_score}</div>
                                            <div className="text-sm text-gray-400">Technical</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Feedback */}
                        {interview.feedback && (
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold mb-3">Feedback</h3>
                                
                                {interview.feedback.strengths && interview.feedback.strengths.length > 0 && (
                                    <div className="mb-4 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-lg">
                                        <h4 className="font-medium text-emerald-400 mb-2">Strengths</h4>
                                        <ul className="space-y-1 text-sm text-gray-300">
                                            {interview.feedback.strengths.map((strength, idx) => (
                                                <li key={idx}>✓ {strength}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {interview.feedback.improvements && interview.feedback.improvements.length > 0 && (
                                    <div className="mb-4 p-4 bg-gray-700/20 border border-gray-600/30 rounded-lg">
                                        <h4 className="font-medium text-gray-300 mb-2">Areas for Improvement</h4>
                                        <ul className="space-y-1 text-sm text-gray-300">
                                            {interview.feedback.improvements.map((improvement, idx) => (
                                                <li key={idx}>→ {improvement}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {interview.feedback.summary && (
                                    <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                                        <h4 className="font-medium mb-2">Summary</h4>
                                        <p className="text-sm text-gray-300">{interview.feedback.summary}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Transcript */}
                        {interview.transcript && interview.transcript.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3">Interview Transcript</h3>
                                <div className="space-y-3">
                                    {interview.transcript.map((message, idx) => (
                                        <div
                                            key={idx}
                                            className={`p-4 rounded-lg ${
                                                message.role === 'user'
                                                    ? 'bg-blue-500/10 border border-blue-500/30 ml-8'
                                                    : 'bg-gray-800/50 border border-gray-700 mr-8'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-xs font-semibold text-gray-400">
                                                    {message.role === 'user' ? 'You' : 'AI Interviewer'}
                                                </span>
                                                {message.timestamp && (
                                                    <span className="text-xs text-gray-500">{message.timestamp}</span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-200">{message.content}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(!interview.transcript || interview.transcript.length === 0) && (
                            <div className="text-center py-8 text-gray-400">
                                No transcript available for this interview
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default Dashboard;
