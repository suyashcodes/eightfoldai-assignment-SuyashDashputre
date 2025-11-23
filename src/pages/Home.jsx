import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { Mic, Sparkles, BrainCircuit } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden p-6">
            {/* Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-sky-500/20 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 max-w-4xl w-full text-center space-y-12">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-6"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 text-sky-400 text-sm font-medium mb-4">
                        <Sparkles size={16} />
                        <span>AI-Powered Interview Coach</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                        Master Your Next <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-purple-400">
                            Interview
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
                        Practice with our advanced AI agent. Get real-time feedback, improve your communication, and land your dream job.
                    </p>
                </motion.div>

                {/* Demo Avatar */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    <Avatar isSpeaking={true} isListening={false} />
                </motion.div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-3 gap-6 text-left">
                    {[
                        { icon: Mic, title: "Voice Interaction", desc: "Speak naturally with our AI interviewer just like a real conversation." },
                        { icon: BrainCircuit, title: "Role Specific", desc: "Tailored questions for Engineering, Sales, Retail, and more." },
                        { icon: Sparkles, title: "Instant Feedback", desc: "Get detailed analysis on your answers and communication style." }
                    ].map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 + (idx * 0.1) }}
                            className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/30 hover:bg-slate-800/50 transition-colors"
                        >
                            <feature.icon className="w-8 h-8 text-sky-400 mb-4" />
                            <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                            <p className="text-sm text-slate-400">{feature.desc}</p>
                        </motion.div>
                    ))}
                </div>

                {/* CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                    className="pt-8"
                >
                    <Button
                        onClick={() => navigate('/setup')}
                        className="w-full md:w-auto text-lg px-8 py-4 mx-auto"
                    >
                        Start Practice Interview
                    </Button>
                </motion.div>
            </div>
        </div>
    );
};

export default Home;
