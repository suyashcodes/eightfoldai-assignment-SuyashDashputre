import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInterview } from '../context/InterviewContext';
import { useAuth } from '../hooks/useAuth';
import { generateFeedback } from '../services/ai';
import { supabase } from '../services/supabase';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CheckCircle, AlertCircle, BarChart2, Home, ArrowRight } from 'lucide-react';

const Feedback = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { state, dispatch } = useInterview();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [analysis, setAnalysis] = useState(null);
    const interviewId = location.state?.interviewId;

    useEffect(() => {
        if (!interviewId || state.messages.length === 0) {
            navigate('/dashboard');
            return;
        }

        const processFeedback = async () => {
            try {
                // Fetch complete interview data from database to get all context
                const { data: interviewData, error: fetchError } = await supabase
                    .from('interviews')
                    .select('*')
                    .eq('id', interviewId)
                    .single();

                if (fetchError) {
                    console.error('Error fetching interview:', fetchError);
                    throw fetchError;
                }

                // Build complete context object with all interview details
                const completeContext = {
                    role: interviewData.role,
                    industry: interviewData.industry || interviewData.category,
                    experience: interviewData.experience,
                    jobDescription: interviewData.job_description,
                    totalQuestions: state.messages.filter(m => m.role === 'assistant').length,
                    totalResponses: state.messages.filter(m => m.role === 'user').length,
                    conversationLength: state.messages.length
                };

                console.log('Generating feedback with complete context:', completeContext);

                // 1. Generate Feedback with complete context
                const result = await generateFeedback(state.messages, completeContext);
                setAnalysis(result);

                // 2. Update existing interview record with feedback
                if (user && result && interviewId) {
                    const { error } = await supabase
                        .from('interviews')
                        .update({
                            overall_score: result.overall_score || 7,
                            communication_score: result.communication || 7,
                            technical_score: result.technical || 6,
                            feedback: {
                                strengths: result.strengths || [],
                                improvements: result.improvements || [],
                                summary: result.summary || 'Good performance overall.'
                            }
                        })
                        .eq('id', interviewId);

                    if (error) {
                        console.error('Error updating feedback:', error);
                    } else {
                        console.log('Feedback saved successfully');
                    }
                }
            } catch (error) {
                console.error("Error saving interview:", error);
            } finally {
                setLoading(false);
            }
        };

        processFeedback();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-gray-400">Analyzing your performance...</p>
                </div>
            </div>
        );
    }

    if (!analysis) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <Card className="text-center max-w-md">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
                    <p className="text-slate-400 mb-6">We couldn't generate feedback at this time.</p>
                    <Button onClick={() => navigate('/')}>Return Home</Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 md:p-12 max-w-6xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
            >
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Interview Analysis</h1>
                        <p className="text-slate-400">Role: {state.config.role}</p>
                    </div>
                    <Button variant="outline" onClick={() => navigate('/dashboard')}>
                        <Home size={18} /> Dashboard
                    </Button>
                </div>

                {/* Score Cards */}
                <div className="grid md:grid-cols-3 gap-6">
                    <Card delay={0.1} className="text-center">
                        <div className="text-4xl font-bold text-sky-400 mb-2">{analysis.overall_score}/10</div>
                        <div className="text-sm text-slate-400">Overall Score</div>
                    </Card>
                    <Card delay={0.2} className="text-center">
                        <div className="text-4xl font-bold text-emerald-400 mb-2">{analysis.communication || 8}/10</div>
                        <div className="text-sm text-slate-400">Communication</div>
                    </Card>
                    <Card delay={0.3} className="text-center">
                        <div className="text-4xl font-bold text-purple-400 mb-2">{analysis.technical || 7}/10</div>
                        <div className="text-sm text-slate-400">Technical Knowledge</div>
                    </Card>
                </div>

                {/* Detailed Feedback */}
                <div className="grid md:grid-cols-2 gap-6">
                    <Card delay={0.4}>
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <CheckCircle className="text-emerald-500" /> Strengths
                        </h3>
                        <ul className="space-y-3">
                            {analysis.strengths && Array.isArray(analysis.strengths) ? (
                                analysis.strengths.map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-slate-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2" />
                                        {item}
                                    </li>
                                ))
                            ) : (
                                <p className="text-slate-400">Good overall performance.</p>
                            )}
                        </ul>
                    </Card>

                    <Card delay={0.5}>
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <BarChart2 className="text-sky-500" /> Areas for Improvement
                        </h3>
                        <ul className="space-y-3">
                            {analysis.improvements && Array.isArray(analysis.improvements) ? (
                                analysis.improvements.map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-slate-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2" />
                                        {item}
                                    </li>
                                ))
                            ) : (
                                <p className="text-slate-400">Practice more to improve confidence.</p>
                            )}
                        </ul>
                    </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                    <button
                        onClick={() => navigate('/setup')}
                        className="px-8 py-4 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
                    >
                        <span className="flex items-center justify-center gap-2">
                            <ArrowRight size={20} />
                            Practice Again
                        </span>
                    </button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-xl font-semibold transition-all"
                    >
                        <span className="flex items-center justify-center gap-2">
                            <Home size={20} />
                            Back to Dashboard
                        </span>
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default Feedback;
