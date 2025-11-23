import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInterview } from '../context/InterviewContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Briefcase, User, Clock, ArrowRight } from 'lucide-react';

const Setup = () => {
    const navigate = useNavigate();
    const { dispatch } = useInterview();
    const [formData, setFormData] = useState({
        role: '',
        category: '',
        experience: '0-2',
    });

    const categories = [
        "Software Engineering", "Sales", "Retail", "Marketing", "Product Management", "Customer Support"
    ];

    const experienceLevels = [
        "0-2 years (Entry)", "3-5 years (Mid)", "5+ years (Senior)", "10+ years (Lead)"
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.role || !formData.category) return;

        dispatch({ type: 'START_INTERVIEW', payload: formData });
        navigate('/interview');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[80px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[80px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xl w-full relative z-10"
            >
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-2">Configure Your Interview</h2>
                    <p className="text-slate-400">Tell us about the role you're applying for.</p>
                </div>

                <Card>
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Role Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                <Briefcase size={16} /> Target Role
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Frontend Developer, Sales Associate"
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                required
                            />
                        </div>

                        {/* Category Selection */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                <User size={16} /> Industry / Category
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, category: cat })}
                                        className={`text-left px-4 py-2 rounded-lg text-sm transition-all \${
                      formData.category === cat 
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/50' 
                        : 'bg-slate-900/30 text-slate-400 border border-slate-700/30 hover:bg-slate-800'
                    }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Experience Level */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                <Clock size={16} /> Experience Level
                            </label>
                            <select
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all appearance-none"
                                value={formData.experience}
                                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                            >
                                {experienceLevels.map((level) => (
                                    <option key={level} value={level}>{level}</option>
                                ))}
                            </select>
                        </div>

                        <div className="pt-4">
                            <Button
                                type="submit"
                                className="w-full justify-center"
                                disabled={!formData.role || !formData.category}
                            >
                                Start Interview <ArrowRight size={18} />
                            </Button>
                        </div>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
};

export default Setup;
