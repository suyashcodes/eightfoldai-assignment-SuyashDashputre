import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabase';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { 
    ArrowLeft, 
    Clock, 
    Target, 
    TrendingUp,
    TrendingDown,
    Calendar,
    Search,
    Filter
} from 'lucide-react';

const History = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, recent, high-score
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (user) {
            fetchInterviews();
        }
    }, [user]);

    const fetchInterviews = async () => {
        try {
            const { data, error } = await supabase
                .from('interviews')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setInterviews(data || []);
        } catch (error) {
            console.error('Error fetching interviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredInterviews = interviews.filter(interview => {
        // Search filter
        const matchesSearch = interview.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             interview.category.toLowerCase().includes(searchQuery.toLowerCase());
        
        if (!matchesSearch) return false;

        // Category filter
        if (filter === 'recent') {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return new Date(interview.created_at) > weekAgo;
        }
        if (filter === 'high-score') {
            return interview.overall_score >= 8;
        }
        return true;
    });

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getScoreColor = (score) => {
        if (score >= 8) return 'text-emerald-400';
        if (score >= 6) return 'text-sky-400';
        if (score >= 4) return 'text-yellow-400';
        return 'text-red-400';
    };

    const getScoreBgColor = (score) => {
        if (score >= 8) return 'bg-emerald-500/10 border-emerald-500/30';
        if (score >= 6) return 'bg-sky-500/10 border-sky-500/30';
        if (score >= 4) return 'bg-yellow-500/10 border-yellow-500/30';
        return 'bg-red-500/10 border-red-500/30';
    };

    const getScoreTrend = (currentIndex) => {
        if (currentIndex >= interviews.length - 1) return null;
        const current = interviews[currentIndex].overall_score;
        const previous = interviews[currentIndex + 1].overall_score;
        return current - previous;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-400">Loading interview history...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 md:p-12 max-w-7xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
            >
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button 
                        variant="outline" 
                        onClick={() => navigate('/dashboard')}
                        className="shrink-0"
                    >
                        <ArrowLeft size={20} />
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold">Interview History</h1>
                        <p className="text-slate-400 mt-1">{interviews.length} total interviews</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by role or category..."
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg transition-all ${
                                filter === 'all' 
                                    ? 'bg-sky-500 text-white' 
                                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'
                            }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('recent')}
                            className={`px-4 py-2 rounded-lg transition-all ${
                                filter === 'recent' 
                                    ? 'bg-sky-500 text-white' 
                                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'
                            }`}
                        >
                            Recent
                        </button>
                        <button
                            onClick={() => setFilter('high-score')}
                            className={`px-4 py-2 rounded-lg transition-all ${
                                filter === 'high-score' 
                                    ? 'bg-sky-500 text-white' 
                                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'
                            }`}
                        >
                            High Score
                        </button>
                    </div>
                </div>

                {/* Interviews List */}
                {filteredInterviews.length === 0 ? (
                    <Card className="text-center py-12">
                        <Filter size={48} className="text-slate-600 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No interviews found</h3>
                        <p className="text-slate-400">Try adjusting your filters or search query</p>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {filteredInterviews.map((interview, idx) => {
                            const trend = getScoreTrend(interviews.indexOf(interview));
                            
                            return (
                                <motion.div
                                    key={interview.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                >
                                    <Card 
                                        className="hover:bg-slate-800/50 transition-all cursor-pointer"
                                        onClick={() => navigate(`/interview-detail/${interview.id}`)}
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                                            {/* Interview Info */}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-xl font-semibold">{interview.role}</h3>
                                                    <span className="px-3 py-1 bg-slate-700/50 rounded-full text-sm text-slate-300">
                                                        {interview.category}
                                                    </span>
                                                </div>
                                                
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} />
                                                        <span>{formatDate(interview.created_at)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Target size={16} />
                                                        <span>{interview.experience}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Score & Trend */}
                                            <div className="flex items-center gap-4">
                                                {trend !== null && (
                                                    <div className={`flex items-center gap-1 ${
                                                        trend > 0 ? 'text-emerald-400' : 
                                                        trend < 0 ? 'text-red-400' : 'text-slate-500'
                                                    }`}>
                                                        {trend > 0 ? <TrendingUp size={20} /> : 
                                                         trend < 0 ? <TrendingDown size={20} /> : null}
                                                        {trend !== 0 && (
                                                            <span className="text-sm font-medium">
                                                                {trend > 0 ? '+' : ''}{trend}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                
                                                <div className={`px-6 py-3 rounded-xl border ${getScoreBgColor(interview.overall_score)}`}>
                                                    <div className="text-xs text-slate-400 mb-1 text-center">Score</div>
                                                    <div className={`text-3xl font-bold ${getScoreColor(interview.overall_score)} text-center`}>
                                                        {interview.overall_score}/10
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default History;
