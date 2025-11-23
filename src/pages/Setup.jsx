import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import { ArrowRight, Briefcase, Building2, Clock, FileText } from 'lucide-react';

const INDUSTRIES = [
    "Software Engineering",
    "Data Science & Analytics",
    "Product Management",
    "Sales & Business Development",
    "Marketing & Advertising",
    "Customer Success & Support",
    "Human Resources",
    "Finance & Accounting",
    "Operations & Logistics",
    "Design (UI/UX/Graphic)",
    "Content Writing & Copywriting",
    "Legal & Compliance",
    "Healthcare & Medical",
    "Education & Teaching",
    "Retail & E-commerce",
    "Real Estate",
    "Consulting",
    "Manufacturing",
    "Hospitality & Tourism",
    "Media & Entertainment",
    "Non-Profit & Social Work",
    "Construction & Engineering",
    "Agriculture & Food",
    "Other"
];

const EXPERIENCE_LEVELS = [
    "0-1 years (Entry Level)",
    "1-3 years (Junior)",
    "3-5 years (Mid-Level)",
    "5-8 years (Senior)",
    "8-12 years (Lead)",
    "12+ years (Executive)"
];

const Setup = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { dispatch } = useInterview();
    
    const [formData, setFormData] = useState({
        role: '',
        industry: '',
        customIndustry: '',
        experience: '1-3 years (Junior)',
        jobDescription: ''
    });

    const [showCustomIndustry, setShowCustomIndustry] = useState(false);

    // Prefill form data if coming from "Practice Again"
    useEffect(() => {
        if (location.state?.prefill) {
            const { role, industry, experience, jobDescription } = location.state.prefill;
            setFormData({
                role: role || '',
                industry: industry || '',
                customIndustry: '',
                experience: experience || '1-3 years (Junior)',
                jobDescription: jobDescription || ''
            });
        }
    }, [location.state]);

    const handleIndustryChange = (e) => {
        const value = e.target.value;
        setFormData({ ...formData, industry: value });
        setShowCustomIndustry(value === 'Other');
        if (value !== 'Other') {
            setFormData({ ...formData, industry: value, customIndustry: '' });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!formData.role.trim() || !formData.industry) {
            alert('Please fill in Role and Industry');
            return;
        }

        const finalIndustry = formData.industry === 'Other' 
            ? formData.customIndustry.trim() 
            : formData.industry;

        if (formData.industry === 'Other' && !formData.customIndustry.trim()) {
            alert('Please specify your industry');
            return;
        }

        const interviewConfig = {
            role: formData.role.trim(),
            industry: finalIndustry,
            experience: formData.experience,
            jobDescription: formData.jobDescription.trim() || null
        };

        dispatch({ type: 'START_INTERVIEW', payload: interviewConfig });
        navigate('/interview');
    };

    return (
        <div className="min-h-screen bg-black text-white">
            <div className="max-w-3xl mx-auto px-6 py-12">
                
                {/* Header */}
                <div className="mb-10">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-gray-400 hover:text-white mb-6 text-sm transition-colors"
                    >
                        ← Back to Dashboard
                    </button>
                    <h1 className="text-4xl font-bold mb-3">Configure Your Interview</h1>
                    <p className="text-gray-400 text-lg">
                        Tell us about the role you're applying for
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    
                    {/* Role Input */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                            <Briefcase size={16} className="text-gray-500" />
                            Target Role / Job Title *
                        </label>
                        <input
                            type="text"
                            placeholder="e.g., Senior Frontend Developer, Sales Manager, Product Designer"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3.5 focus:outline-none focus:border-gray-500 transition-colors placeholder:text-gray-600"
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            required
                        />
                    </div>

                    {/* Industry Dropdown */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                            <Building2 size={16} className="text-gray-500" />
                            Industry / Field *
                        </label>
                        <select
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3.5 focus:outline-none focus:border-gray-500 transition-colors"
                            value={formData.industry}
                            onChange={handleIndustryChange}
                            required
                        >
                            <option value="">Select your industry...</option>
                            {INDUSTRIES.map((industry) => (
                                <option key={industry} value={industry}>
                                    {industry}
                                </option>
                            ))}
                        </select>

                        {/* Custom Industry Input (shows when "Other" selected) */}
                        {showCustomIndustry && (
                            <input
                                type="text"
                                placeholder="Please specify your industry"
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3.5 mt-3 focus:outline-none focus:border-gray-500 transition-colors placeholder:text-gray-600"
                                value={formData.customIndustry}
                                onChange={(e) => setFormData({ ...formData, customIndustry: e.target.value })}
                                required={showCustomIndustry}
                            />
                        )}
                    </div>

                    {/* Experience Level */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                            <Clock size={16} className="text-gray-500" />
                            Experience Level *
                        </label>
                        <select
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3.5 focus:outline-none focus:border-gray-500 transition-colors"
                            value={formData.experience}
                            onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                            required
                        >
                            {EXPERIENCE_LEVELS.map((level) => (
                                <option key={level} value={level}>
                                    {level}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Job Description (Optional) */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                            <FileText size={16} className="text-gray-500" />
                            Job Description (Optional)
                        </label>
                        <p className="text-xs text-gray-500 mb-3">
                            Paste the job description if you have it. This helps the AI ask more targeted questions.
                        </p>
                        <textarea
                            placeholder="Paste job description here...&#10;&#10;Example:&#10;We're looking for a Senior Frontend Developer with 5+ years of experience in React, TypeScript, and modern web technologies..."
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3.5 focus:outline-none focus:border-gray-500 transition-colors placeholder:text-gray-600 resize-none"
                            rows="8"
                            value={formData.jobDescription}
                            onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            {formData.jobDescription.length} characters
                        </p>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full bg-white text-black font-semibold py-4 rounded-lg hover:bg-gray-200 transition-all flex items-center justify-center gap-2 text-lg"
                        >
                            Start Interview
                            <ArrowRight size={20} />
                        </button>
                    </div>

                    <p className="text-center text-xs text-gray-500">
                        * Required fields
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Setup;
