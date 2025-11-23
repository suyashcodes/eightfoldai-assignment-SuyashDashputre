import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { Sparkles, ArrowRight, Mic, TrendingUp, Award } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    // If user is logged in, redirect to dashboard
    React.useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
            {/* Subtle background pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gray-800/20 via-transparent to-transparent pointer-events-none" />
            
            <div className="relative z-10">
                {/* Hero Section */}
                <div className="min-h-screen flex flex-col items-center justify-center px-6 py-20">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-5xl w-full text-center space-y-8"
                    >
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm"
                        >
                            <Sparkles size={16} className="text-blue-400" />
                            <span className="text-sm text-gray-300">AI-Powered Interview Practice</span>
                        </motion.div>

                        {/* Main Heading */}
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight">
                            Ace Your Next
                            <br />
                            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                                Interview
                            </span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
                            Practice with AI. Get instant feedback. Land your dream job.
                        </p>

                        {/* CTA Button */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="pt-8"
                        >
                            <button
                                onClick={() => navigate('/login')}
                                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl font-semibold text-lg shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105"
                            >
                                Get Started Free
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </motion.div>

                        {/* Social Proof */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="text-sm text-gray-500"
                        >
                            No credit card required • Start practicing in seconds
                        </motion.p>
                    </motion.div>
                </div>

                {/* Features Section */}
                <div className="max-w-7xl mx-auto px-6 py-20">
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: Mic,
                                title: "Natural Voice Conversations",
                                desc: "Speak directly with AI like a real interviewer. No typing needed."
                            },
                            {
                                icon: TrendingUp,
                                title: "Track Your Progress",
                                desc: "See detailed analytics and improvement trends over time."
                            },
                            {
                                icon: Award,
                                title: "Personalized Feedback",
                                desc: "Get AI-powered insights on communication, skills, and areas to improve."
                            }
                        ].map((feature, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-300"
                            >
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                                    <feature.icon size={24} className="text-blue-400" />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Footer CTA */}
                <div className="max-w-4xl mx-auto px-6 py-20 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="p-12 rounded-3xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 backdrop-blur-sm"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Ready to get started?
                        </h2>
                        <p className="text-gray-400 mb-8 text-lg">
                            Join thousands preparing for their dream interviews
                        </p>
                        <button
                            onClick={() => navigate('/login')}
                            className="inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                        >
                            Start Practicing Now
                            <ArrowRight size={20} />
                        </button>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Home;
