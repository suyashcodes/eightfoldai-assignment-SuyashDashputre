import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../services/supabase';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { 
    ArrowLeft, 
    Calendar, 
    Target, 
    User, 
    Bot,
    CheckCircle,
    AlertCircle,
    TrendingUp,
    MessageSquare,
    Award
} from 'lucide-react';

const InterviewDetail = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [interview, setInterview] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInterviewDetails();
    }, [id]);

    const fetchInterviewDetails = async () => {
        try {
            // Fetch interview
            const { data: interviewData, error: interviewError } = await supabase
                .from('interviews')
                .select('*')
                .eq('id', id)
                .single();

            if (interviewError) throw interviewError;
            setInterview(interviewData);

            // Fetch messages
            const { data: messagesData, error: messagesError } = await supabase
                .from('messages')
                .select('*')
                .eq('interview_id', id)
                .order('created_at', { ascending: true });

            if (messagesError) throw messagesError;
            setMessages(messagesData || []);
        } catch (error) {
            console.error('Error fetching interview details:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            weekday: 'long',
            month: 'long', 
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getScoreColor = (score) => {
        if (score >= 8) return 'text-emerald-400';
        if (score >= 6) return 'text-sky-400';
        if (score >= 4) return 'text-yellow-400';
        return 'text-red-400';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-400">Loading interview details...</p>
                </div>
            </div>
        );
    }

    if (!interview) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Card className="text-center max-w-md">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Interview Not Found</h2>
                    <p className="text-slate-400 mb-6">This interview doesn't exist or you don't have access to it.</p>
                    <Button onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </Button>
                </Card>
            </div>
        );
    }

    const feedback = interview.feedback_json || {};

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
                        onClick={() => navigate('/history')}
                        className="shrink-0"
                    >
                        <ArrowLeft size={20} />
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold">{interview.role} Interview</h1>
                        <p className="text-slate-400 mt-1">{formatDate(interview.created_at)}</p>
                    </div>
                </div>

                {/* Interview Metadata */}
                <Card>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
                                <Target size={16} />
                                <span>Category</span>
                            </div>
                            <div className="text-lg font-semibold">{interview.category}</div>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
                                <TrendingUp size={16} />
                                <span>Experience Level</span>
                            </div>
                            <div className="text-lg font-semibold">{interview.experience}</div>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
                                <MessageSquare size={16} />
                                <span>Questions Asked</span>
                            </div>
                            <div className="text-lg font-semibold">
                                {messages.filter(m => m.role === 'assistant').length}
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Scores */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="text-center">
                        <Award className="w-12 h-12 text-sky-400 mx-auto mb-3" />
                        <div className={`text-4xl font-bold mb-2 ${getScoreColor(interview.overall_score)}`}>
                            {interview.overall_score}/10
                        </div>
                        <div className="text-slate-400">Overall Score</div>
                    </Card>
                    
                    <Card className="text-center">
                        <div className={`text-4xl font-bold mb-2 ${getScoreColor(feedback.communication || 7)}`}>
                            {feedback.communication || 7}/10
                        </div>
                        <div className="text-slate-400">Communication</div>
                    </Card>
                    
                    <Card className="text-center">
                        <div className={`text-4xl font-bold mb-2 ${getScoreColor(feedback.technical || 7)}`}>
                            {feedback.technical || 7}/10
                        </div>
                        <div className="text-slate-400">Technical Knowledge</div>
                    </Card>
                </div>

                {/* Feedback */}
                <div className="grid md:grid-cols-2 gap-6">
                    <Card>
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <CheckCircle className="text-emerald-500" /> Strengths
                        </h3>
                        <ul className="space-y-3">
                            {feedback.strengths && Array.isArray(feedback.strengths) ? (
                                feedback.strengths.map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-300">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))
                            ) : (
                                <li className="text-slate-400">Good overall performance</li>
                            )}
                        </ul>
                    </Card>

                    <Card>
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <TrendingUp className="text-sky-500" /> Areas for Improvement
                        </h3>
                        <ul className="space-y-3">
                            {feedback.improvements && Array.isArray(feedback.improvements) ? (
                                feedback.improvements.map((item, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-300">
                                        <span className="w-2 h-2 rounded-full bg-sky-500 mt-2 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))
                            ) : (
                                <li className="text-slate-400">Keep practicing to improve</li>
                            )}
                        </ul>
                    </Card>
                </div>

                {/* Summary */}
                {feedback.summary && (
                    <Card>
                        <h3 className="text-xl font-semibold mb-4">Summary</h3>
                        <p className="text-slate-300 leading-relaxed">{feedback.summary}</p>
                    </Card>
                )}

                {/* Full Transcript */}
                <Card>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold flex items-center gap-2">
                            <MessageSquare className="text-sky-400" />
                            Complete Interview Transcript
                        </h3>
                        <span className="text-sm text-slate-400">
                            {messages.length} messages
                        </span>
                    </div>

                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {messages.map((msg, idx) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                            >
                                <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                    msg.role === 'user' 
                                        ? 'bg-sky-500/20 text-sky-400' 
                                        : 'bg-purple-500/20 text-purple-400'
                                }`}>
                                    {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                                </div>
                                
                                <div className={`flex-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                    <div className={`inline-block px-5 py-3 rounded-2xl max-w-[85%] ${
                                        msg.role === 'user'
                                            ? 'bg-sky-500/20 text-slate-100 rounded-tr-sm'
                                            : 'bg-slate-800/70 text-slate-200 rounded-tl-sm'
                                    }`}>
                                        <p className="leading-relaxed">{msg.content}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </Card>

                {/* Actions */}
                <div className="flex gap-4 justify-center">
                    <Button variant="outline" onClick={() => navigate('/history')}>
                        <ArrowLeft size={18} />
                        Back to History
                    </Button>
                    <Button onClick={() => navigate('/setup')}>
                        Practice Again
                    </Button>
                </div>
            </motion.div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: rgba(51, 65, 85, 0.3);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(14, 165, 233, 0.5);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(14, 165, 233, 0.7);
                }
            `}</style>
        </div>
    );
};

export default InterviewDetail;
