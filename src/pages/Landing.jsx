import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
    Mic, MessageSquare, TrendingUp, Award, Target, CheckCircle, 
    Sparkles, ArrowRight, Brain, Clock, Zap, LineChart, Headphones, Users
} from 'lucide-react';
import { HeroGeometric } from '@/components/ui/shape-landing-hero';
import { TypewriterEffectSmooth } from '@/components/ui/typewriter-effect';

const Landing = () => {
    const navigate = useNavigate();

    const heroWords = [
        { text: "Ace" },
        { text: "Interviews" },
        { text: "with" },
        { text: "AI" }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
            {/* Geometric Background - Full Page */}
            <div className="fixed inset-0 z-0">
                <HeroGeometric 
                    badge=""
                    title1=""
                    title2=""
                />
            </div>

            {/* Content Layer */}
            <div className="relative z-10">
                {/* Navigation */}
                <nav className="fixed top-0 w-full z-50 bg-slate-950/60 backdrop-blur-xl border-b border-white/5">
                    <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 bg-linear-to-br from-emerald-500/30 via-blue-500/30 to-purple-500/30 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/10">
                                <Mic size={24} className="text-emerald-400" />
                            </div>
                            <span className="text-xl font-bold bg-linear-to-r from-white via-emerald-200 to-blue-200 bg-clip-text text-transparent">InterviewAI</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={() => navigate('/login')}
                                className="px-5 py-2.5 text-slate-300 hover:text-white transition-colors font-medium"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate('/signup')}
                                className="px-6 py-2.5 bg-linear-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 rounded-lg font-semibold transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 flex items-center gap-2"
                            >
                                Get Started <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                </nav>

                {/* Hero Section - Minimal overlay on HeroGeometric */}
                <section className="pt-40 pb-20 px-6 min-h-screen flex items-center">
                    <div className="max-w-7xl mx-auto w-full">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-center max-w-5xl mx-auto"
                        >
                            <TypewriterEffectSmooth words={heroWords} />
                            
                            <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed mt-8">
                                Practice with AI-powered mock interviews tailored to your role. 
                                Get <span className="text-emerald-400 font-semibold">real-time feedback</span> and improve dramatically.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                                <button
                                    onClick={() => navigate('/signup')}
                                    className="group px-10 py-5 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105 active:scale-95 flex items-center gap-3 border border-emerald-500/30"
                                >
                                    Start Practicing Free
                                    <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-32 px-6">
                    <div className="max-w-7xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="text-center mb-20"
                        >
                            <h2 className="text-5xl font-bold mb-6 bg-linear-to-r from-white to-slate-400 bg-clip-text text-transparent">
                                Everything You Need to Succeed
                            </h2>
                            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                                Comprehensive AI-powered tools designed for interview excellence
                            </p>
                        </motion.div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <FeatureCard
                                icon={Brain}
                                title="AI-Powered Questions"
                                description="Get realistic interview questions tailored to your role, experience level, and industry using advanced AI."
                                gradient="from-emerald-500/20 to-emerald-500/5"
                                iconColor="text-emerald-400"
                            />
                            <FeatureCard
                                icon={Headphones}
                                title="Voice Interaction"
                                description="Practice speaking naturally with voice recognition and real-time conversation flow that feels human."
                                gradient="from-blue-500/20 to-blue-500/5"
                                iconColor="text-blue-400"
                            />
                            <FeatureCard
                                icon={LineChart}
                                title="Performance Analytics"
                                description="Track your progress with detailed metrics, visual insights, and data-driven improvement recommendations."
                                gradient="from-purple-500/20 to-purple-500/5"
                                iconColor="text-purple-400"
                            />
                            <FeatureCard
                                icon={MessageSquare}
                                title="Instant Feedback"
                                description="Receive detailed feedback on communication, technical skills, and specific areas for improvement after each session."
                                gradient="from-pink-500/20 to-pink-500/5"
                                iconColor="text-pink-400"
                            />
                            <FeatureCard
                                icon={Target}
                                title="Role-Specific Practice"
                                description="Choose from 50+ industries and customize questions based on actual job descriptions for targeted practice."
                                gradient="from-orange-500/20 to-orange-500/5"
                                iconColor="text-orange-400"
                            />
                            <FeatureCard
                                icon={Clock}
                                title="Flexible Scheduling"
                                description="Practice anytime, anywhere. No scheduling needed. Your personal AI interviewer is always ready 24/7."
                                gradient="from-cyan-500/20 to-cyan-500/5"
                                iconColor="text-cyan-400"
                            />
                        </div>
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="py-32 px-6">
                    <div className="max-w-7xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="text-center mb-20"
                        >
                            <h2 className="text-5xl font-bold mb-6">How It Works</h2>
                            <p className="text-xl text-slate-400">Get interview-ready in three simple steps</p>
                        </motion.div>

                        <div className="grid md:grid-cols-3 gap-10">
                            <StepCard
                                number="1"
                                title="Set Your Profile"
                                description="Tell us about the role, industry, and your experience level. Paste a job description for even better results."
                                icon={Target}
                            />
                            <StepCard
                                number="2"
                                title="Start Practicing"
                                description="Engage in a realistic interview conversation with our AI. Answer questions using voice or text naturally."
                                icon={Mic}
                            />
                            <StepCard
                                number="3"
                                title="Get Feedback"
                                description="Review your performance with detailed scores, strengths, and personalized improvement tips instantly."
                                icon={TrendingUp}
                            />
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-32 px-6">
                    <div className="max-w-5xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6 }}
                            className="border border-white/10 rounded-3xl p-16 text-center"
                        >
                            <div className="relative z-10">
                                <h2 className="text-5xl font-bold mb-6 bg-linear-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                                    Ready to Ace Your Next Interview?
                                </h2>
                                <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                                    Join thousands of job seekers who dramatically improved their interview skills with InterviewAI
                                </p>
                                <button
                                    onClick={() => navigate('/signup')}
                                    className="px-12 py-6 bg-linear-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 rounded-xl font-bold text-xl transition-all shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto"
                                >
                                    Get Started for Free
                                    <ArrowRight size={24} />
                                </button>
                                <p className="text-sm text-slate-500 mt-6">
                                    No credit card required • Start practicing in 2 minutes
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="py-12 px-6 border-t border-white/5">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-linear-to-br from-emerald-500/30 to-blue-500/30 rounded-lg flex items-center justify-center">
                                    <Mic size={20} className="text-emerald-400" />
                                </div>
                                <div className="font-bold text-white">InterviewAI</div>
                            </div>
                            <p className="text-sm text-slate-400">
                                &copy; 2025 InterviewAI. All rights reserved.
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ value, label, icon: Icon }) => {
    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm hover:bg-white/10 transition-all"
        >
            <Icon size={28} className="text-emerald-400 mb-3 mx-auto" />
            <div className="text-4xl font-bold text-white mb-2">{value}</div>
            <div className="text-sm text-slate-400">{label}</div>
        </motion.div>
    );
};

// Feature Card Component
const FeatureCard = ({ icon: Icon, title, description, gradient, iconColor }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            whileHover={{ scale: 1.03, y: -5 }}
            className={`p-8 bg-linear-to-br ${gradient} border border-white/10 rounded-2xl backdrop-blur-sm hover:border-white/20 transition-all`}
        >
            <div className={`w-14 h-14 ${iconColor.replace('text-', 'bg-').replace('400', '500/20')} rounded-xl flex items-center justify-center mb-5`}>
                <Icon size={28} className={iconColor} />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-white">{title}</h3>
            <p className="text-slate-400 leading-relaxed">{description}</p>
        </motion.div>
    );
};

// Step Card Component
const StepCard = ({ number, title, description, icon: Icon }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: parseInt(number) * 0.1 }}
            className="group"
        >
            <div className="p-8 border border-white/10 rounded-2xl hover:border-emerald-500/30 transition-all">
                <div className="text-5xl font-black text-emerald-400/20 mb-4">{number}</div>
                <Icon size={32} className="text-emerald-400 mb-4" />
                <h3 className="text-2xl font-bold mb-4 text-white">{title}</h3>
                <p className="text-slate-400 leading-relaxed">{description}</p>
            </div>
        </motion.div>
    );
};

export default Landing;
