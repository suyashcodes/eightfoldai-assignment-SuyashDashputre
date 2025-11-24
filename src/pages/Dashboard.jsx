import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabase';
import { 
    TrendingUp, Target, Award, Clock, PlayCircle, 
    ChevronRight, X, MessageSquare, Calendar, LogOut, Trash2, Mic 
} from 'lucide-react';
import { HeroGeometric } from '@/components/ui/shape-landing-hero';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, signOut } = useAuth();
    const [interviews, setInterviews] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState(null);
    const [showRecentRoles, setShowRecentRoles] = useState(true);
    const [showInterviews, setShowInterviews] = useState(true);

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

            // Calculate average scores for gauges
            const totalComm = completedInterviews.reduce((sum, i) => sum + (i.communication_score || 0), 0);
            const avgCommunication = completedInterviews.length > 0 ? Math.round(totalComm / completedInterviews.length) : 0;
            
            const totalTech = completedInterviews.reduce((sum, i) => sum + (i.technical_score || 0), 0);
            const avgTechnical = completedInterviews.length > 0 ? Math.round(totalTech / completedInterviews.length) : 0;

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
                avgCommunication: avgCommunication,
                avgTechnical: avgTechnical,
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

    const handleDeleteInterview = async (interviewId, e) => {
        e.stopPropagation(); // Prevent opening the detail popup
        
        if (!confirm('Are you sure you want to delete this interview? This action cannot be undone.')) {
            return;
        }

        try {
            const { error } = await supabase
                .from('interviews')
                .delete()
                .eq('id', interviewId)
                .eq('user_id', user.id);

            if (error) throw error;

            // Refresh the dashboard data
            fetchDashboardData();
        } catch (error) {
            console.error('Error deleting interview:', error);
            alert('Failed to delete interview. Please try again.');
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
                <div className="text-white">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen text-white relative overflow-hidden">
            {/* Geometric Background */}
            <div className="fixed inset-0 z-0">
                <HeroGeometric badge="" title1="" title2="" />
            </div>

            <div className="relative z-10">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    
                    {/* Header with Logo */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 gap-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full md:w-auto">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 bg-linear-to-br from-emerald-500/30 via-blue-500/30 to-purple-500/30 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/10">
                                    <Mic size={24} className="text-emerald-400" />
                                </div>
                                <span className="text-xl font-bold bg-linear-to-r from-white via-emerald-200 to-blue-200 bg-clip-text text-transparent">InterviewAI</span>
                            </div>
                            <div className="hidden sm:block h-8 w-px bg-white/10" />
                            <div>
                                <h1 className="text-xl sm:text-2xl font-bold">Welcome back, {user?.email?.split('@')[0]}!</h1>
                                <p className="text-xs sm:text-sm text-gray-400">Track your interview practice progress</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all self-start md:self-auto"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    </div>

                {/* Stats Cards */}
                {stats && stats.total > 0 ? (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
                            {/* Prepare Interview Card */}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/setup')}
                                className="p-4 bg-linear-to-br from-gray-700 to-gray-800 rounded-xl shadow-lg hover:shadow-gray-700/30 transition-all border border-gray-600/30"
                            >
                                <PlayCircle size={24} className="text-emerald-400 mb-2" />
                                <div className="text-sm font-bold text-white mb-1">Start New</div>
                                <div className="text-xs text-gray-400">Interview</div>
                            </motion.button>
                            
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

                        {/* Analytics Dashboard with 3 Half Circle Gauges */}
                        <div className="mb-6 sm:mb-8">
                            <h3 className="text-base sm:text-lg md:text-xl font-semibold mb-3 sm:mb-4">Interview Preparation Journey - Average Scores</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                <HalfCircleGauge 
                                    label="Overall Score" 
                                    value={stats.averageScore} 
                                    color="#10b981"
                                />
                                <HalfCircleGauge 
                                    label="Communication" 
                                    value={stats.avgCommunication} 
                                    color="#3b82f6"
                                />
                                <HalfCircleGauge 
                                    label="Technical Skills" 
                                    value={stats.avgTechnical} 
                                    color="#8b5cf6"
                                />
                            </div>
                        </div>

                    </>
                ) : null}

                {/* Start New Interview CTA */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/setup')}
                    className="w-full mb-6 sm:mb-8 p-4 sm:p-6 bg-linear-to-r from-gray-700 to-gray-800 rounded-2xl shadow-lg shadow-gray-900/50 hover:shadow-gray-900/70 transition-all flex items-center justify-between"
                >
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-full flex items-center justify-center">
                            <PlayCircle size={20} className="sm:hidden" />
                            <PlayCircle size={24} className="hidden sm:block" />
                        </div>
                        <div className="text-left">
                            <h3 className="text-base sm:text-xl font-semibold">Start New Interview</h3>
                            <p className="text-xs sm:text-sm text-white/80">Practice and improve your skills</p>
                        </div>
                    </div>
                    <ChevronRight size={20} className="sm:hidden" />
                    <ChevronRight size={24} className="hidden sm:block" />
                </motion.button>

                {/* Recent Roles - Quick Restart - Collapsible */}
                {stats?.recentRoles && stats.recentRoles.length > 0 && (
                    <div className="mb-6 sm:mb-8">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold">Recent Practice Roles</h2>
                            <button
                                onClick={() => setShowRecentRoles(!showRecentRoles)}
                                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all flex items-center gap-2"
                            >
                                <motion.div
                                    animate={{ rotate: showRecentRoles ? 180 : 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <ChevronRight size={16} className="rotate-90" />
                                </motion.div>
                                <span className="text-sm">{showRecentRoles ? 'Hide' : 'Show'}</span>
                            </button>
                        </div>
                        <motion.div
                            initial={false}
                            animate={{ 
                                height: showRecentRoles ? 'auto' : 0,
                                opacity: showRecentRoles ? 1 : 0
                            }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="overflow-hidden"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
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
                        </motion.div>
                    </div>
                )}

                {/* Past Interviews - Collapsible */}
                <div className="mb-6 sm:mb-8">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold">Your Interviews</h2>
                        <button
                            onClick={() => setShowInterviews(!showInterviews)}
                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all flex items-center gap-2"
                        >
                            <motion.div
                                animate={{ rotate: showInterviews ? 180 : 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <ChevronRight size={16} className="rotate-90" />
                            </motion.div>
                            <span className="text-sm">{showInterviews ? 'Hide' : 'Show'}</span>
                        </button>
                    </div>
                    
                    <motion.div
                        initial={false}
                        animate={{ 
                            height: showInterviews ? 'auto' : 0,
                            opacity: showInterviews ? 1 : 0
                        }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                    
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                            {interviews.map((interview) => (
                                <InterviewCard
                                    key={interview.id}
                                    interview={interview}
                                    onClick={() => setSelectedInterview(interview)}
                                    onDelete={handleDeleteInterview}
                                />
                            ))}
                        </div>
                    )}
                    </motion.div>
                </div>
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
        <div className={`p-4 bg-linear-to-br ${colorClasses[color]} border rounded-xl backdrop-blur-sm`}>
            <Icon size={20} className="text-gray-400 mb-2" />
            <div className="text-2xl font-bold mb-1">{value}</div>
            <div className="text-sm text-gray-400">{label}</div>
        </div>
    );
};

// Half Circle Gauge Component
const HalfCircleGauge = ({ label, value, color }) => {
    // Calculate angle for the gauge (0-180 degrees for half circle)
    const percentage = (value / 10) * 100;
    const angle = (percentage / 100) * 180;
    
    return (
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl flex flex-col items-center">
            <div className="relative w-48 h-24 mb-4">
                <svg className="w-full h-full" viewBox="0 0 200 100" style={{ overflow: 'visible' }}>
                    {/* Background arc */}
                    <path
                        d="M 20 90 A 80 80 0 0 1 180 90"
                        fill="none"
                        stroke="#374151"
                        strokeWidth="16"
                        strokeLinecap="round"
                    />
                    {/* Colored arc - gradient effect */}
                    <path
                        d="M 20 90 A 80 80 0 0 1 180 90"
                        fill="none"
                        stroke={color}
                        strokeWidth="16"
                        strokeLinecap="round"
                        strokeDasharray={`${(angle / 180) * 251.2} 251.2`}
                        style={{
                            filter: `drop-shadow(0 0 3px ${color}40)`,
                            transition: 'stroke-dasharray 1s ease-out'
                        }}
                    />
                    {/* Center value */}
                    <text
                        x="100"
                        y="75"
                        textAnchor="middle"
                        className="text-4xl font-bold"
                        fill="white"
                    >
                        {value}
                    </text>
                    <text
                        x="100"
                        y="90"
                        textAnchor="middle"
                        className="text-sm"
                        fill="#9ca3af"
                    >
                        / 10
                    </text>
                </svg>
            </div>
            <div className="text-center">
                <div className="text-lg font-semibold text-white">{label}</div>
                <div className="text-sm text-gray-400 mt-1">
                    {percentage.toFixed(0)}% Performance
                </div>
            </div>
        </div>
    );
};

// Interview Card Component
const InterviewCard = ({ interview, onClick, onDelete }) => {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const hasMetrics = interview.overall_score || interview.communication_score || interview.technical_score;

    return (
        <motion.div
            onClick={onClick}
            className="p-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl cursor-pointer transition-all relative group"
        >
            {/* Flex layout: Details on left, Metrics centered, Delete on right */}
            <div className="flex gap-4 items-center">
                {/* Interview Details - Left Side */}
                <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{interview.role}</h3>
                    <p className="text-sm text-gray-400 mb-3">{interview.industry}</p>
                    
                    <div className="space-y-2 text-xs text-gray-400">
                        <div className="flex items-center gap-2">
                            <Calendar size={14} />
                            <span>{formatDate(interview.created_at)}</span>
                        </div>
                        {interview.question_count > 0 && (
                            <div className="flex items-center gap-2">
                                <MessageSquare size={14} />
                                <span>{interview.question_count} questions</span>
                            </div>
                        )}
                        {interview.experience && (
                            <div className="flex items-center gap-2">
                                <Target size={14} />
                                <span>{interview.experience}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Metrics Section - Center Right */}
                {hasMetrics ? (
                    <div className="w-32 space-y-2 shrink-0 self-center">
                        {/* Overall Score */}
                        {interview.overall_score && (
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-400">Overall</span>
                                    <span className="text-emerald-400 font-semibold">{interview.overall_score}/10</span>
                                </div>
                                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-linear-to-r from-emerald-500 to-emerald-400 transition-all duration-500 rounded-full"
                                        style={{ width: `${(interview.overall_score / 10) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                        
                        {/* Communication Score */}
                        {interview.communication_score && (
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-400">Comm</span>
                                    <span className="text-blue-400 font-semibold">{interview.communication_score}/10</span>
                                </div>
                                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-linear-to-r from-blue-500 to-blue-400 transition-all duration-500 rounded-full"
                                        style={{ width: `${(interview.communication_score / 10) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                        
                        {/* Technical Score */}
                        {interview.technical_score && (
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-400">Tech</span>
                                    <span className="text-purple-400 font-semibold">{interview.technical_score}/10</span>
                                </div>
                                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-linear-to-r from-purple-500 to-purple-400 transition-all duration-500 rounded-full"
                                        style={{ width: `${(interview.technical_score / 10) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-32 flex items-center justify-center shrink-0">
                        <div className="text-xs text-gray-500 text-center">
                            No metrics
                        </div>
                    </div>
                )}
            </div>

            {/* View Details Footer with Delete */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-sm">
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                    View Details
                    <ChevronRight size={16} />
                </span>
                <button
                    onClick={(e) => onDelete(interview.id, e)}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 rounded-lg transition-all"
                    title="Delete interview"
                >
                    <Trash2 size={14} className="text-red-400" />
                </button>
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
