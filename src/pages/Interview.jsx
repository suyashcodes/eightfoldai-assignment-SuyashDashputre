import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterview } from '../context/InterviewContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { generateResponse } from '../services/ai';
import { supabase } from '../services/supabase';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';
import { WaveformVisualizer } from '../components/WaveformVisualizer';
import { TranscriptPanel } from '../components/TranscriptPanel';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Square, Volume2, VolumeX, MessageSquare, Zap } from 'lucide-react';

const Interview = () => {
    const navigate = useNavigate();
    const { state, dispatch } = useInterview();
    const { user } = useAuth();
    const { 
        isListening, 
        transcript,
        interimTranscript, 
        startListening, 
        stopListening,
        resetTranscript, 
        hasRecognition, 
        error,
        audioLevel 
    } = useSpeechRecognition();
    const { isSpeaking, speak, cancel } = useSpeechSynthesis();

    const [isProcessing, setIsProcessing] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [audioEnabled, setAudioEnabled] = useState(true);
    const [showTranscript, setShowTranscript] = useState(true);
    const [processingTimeout, setProcessingTimeout] = useState(null);
    const [interviewId, setInterviewId] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const lastTranscriptRef = useRef('');

    // Redirect if no config
    useEffect(() => {
        if (!state.config.role) {
            navigate('/setup');
        }
    }, [state.config, navigate]);

    // Initial Question - Create interview in DB
    useEffect(() => {
        if (state.status === 'active' && state.messages.length === 0 && !isProcessing && !interviewId) {
            createInterviewRecord();
        }
    }, [state.status]);

    // Handle completed speech (when user stops talking)
    useEffect(() => {
        if (transcript && transcript !== lastTranscriptRef.current && !isListening) {
            lastTranscriptRef.current = transcript;
            
            if (processingTimeout) {
                clearTimeout(processingTimeout);
            }

            const timeout = setTimeout(() => {
                handleUserResponse(transcript);
                resetTranscript();
            }, 500);

            setProcessingTimeout(timeout);
        }

        return () => {
            if (processingTimeout) {
                clearTimeout(processingTimeout);
            }
        };
    }, [transcript, isListening]);

    // Create interview record in database
    const createInterviewRecord = async () => {
        try {
            const { data, error } = await supabase
                .from('interviews')
                .insert({
                    user_id: user.id,
                    role: state.config.role,
                    category: state.config.industry, // For backward compatibility
                    industry: state.config.industry,
                    experience: state.config.experience,
                    job_description: state.config.jobDescription,
                    status: 'active',
                    transcript: []
                })
                .select()
                .single();

            if (error) throw error;

            setInterviewId(data.id);
            setStartTime(new Date());
            console.log('Interview created:', data.id);
            
            // Now start the interview
            startInterview(data.id);
        } catch (error) {
            console.error('Error creating interview:', error);
            alert('Failed to start interview. Please try again.');
        }
    };

    const startInterview = async (dbInterviewId) => {
        setIsProcessing(true);
        const initialMessage = [
            { 
                role: 'user', 
                content: `Start the interview for a ${state.config.role} role. Ask me the first question. Keep it concise and professional.` 
            }
        ];

        const response = await generateResponse(initialMessage, state.config);

        if (response) {
            // Add to local state
            dispatch({ type: 'ADD_MESSAGE', payload: response });
            setCurrentQuestion(response.content);
            
            // Save to database
            await saveMessageToDatabase(dbInterviewId, response.role, response.content);
            
            if (audioEnabled) {
                speak(response.content);
            }
        }
        setIsProcessing(false);
    };

    const saveMessageToDatabase = async (dbInterviewId, role, content) => {
        try {
            const timestamp = new Date().toLocaleTimeString('en-US', { 
                hour12: false, 
                hour: '2-digit', 
                minute: '2-digit', 
                second: '2-digit' 
            });

            const { error } = await supabase.rpc('append_message_to_interview', {
                interview_uuid: dbInterviewId,
                message_role: role,
                message_content: content
            });

            if (error) {
                console.error('Error saving message:', error);
            }
        } catch (error) {
            console.error('Error in saveMessageToDatabase:', error);
        }
    };

    const handleUserResponse = async (userText) => {
        if (!userText.trim() || isProcessing || !interviewId) return;

        if (isListening) {
            stopListening();
        }

        // Add user message to local state
        const userMessage = { role: 'user', content: userText };
        dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
        
        // Save user message to database
        await saveMessageToDatabase(interviewId, 'user', userText);
        
        setIsProcessing(true);

        const contextMessages = state.messages.concat(userMessage);
        const response = await generateResponse(contextMessages, state.config);

        if (response) {
            // Add AI response to local state
            dispatch({ type: 'ADD_MESSAGE', payload: response });
            setCurrentQuestion(response.content);
            
            // Save AI response to database
            await saveMessageToDatabase(interviewId, response.role, response.content);
            
            if (audioEnabled) {
                speak(response.content);
            }
        }
        
        setIsProcessing(false);
    };

    const toggleRecording = () => {
        if (isListening) {
            stopListening();
        } else {
            // Stop AI speaking and start listening
            if (isSpeaking) {
                cancel();
            }
            startListening();
        }
    };

    const endInterview = async () => {
        cancel();
        stopListening();
        
        // Calculate duration
        const duration = startTime ? Math.round((new Date() - startTime) / 60000) : 0;
        
        // Update interview as completed
        if (interviewId) {
            try {
                await supabase
                    .from('interviews')
                    .update({
                        status: 'completed',
                        ended_at: new Date().toISOString(),
                        duration_minutes: duration
                    })
                    .eq('id', interviewId);
                
                console.log('Interview ended and saved:', interviewId);
            } catch (error) {
                console.error('Error ending interview:', error);
            }
        }
        
        dispatch({ type: 'END_INTERVIEW' });
        navigate('/feedback', { state: { interviewId } });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-between p-4 md:p-6 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div 
                    className="absolute top-[10%] left-[10%] w-[500px] h-[500px] bg-sky-500/5 rounded-full blur-[100px]"
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />
                <motion.div 
                    className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] bg-gray-500/5 rounded-full blur-[100px]"
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.2, 0.4, 0.2]
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 1
                    }}
                />
            </div>

            {/* Header */}
            <div className="w-full max-w-7xl flex justify-between items-center z-10">
                <div className="flex items-center gap-4">
                    <div className="px-4 py-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-full">
                        <span className="text-sm">
                            <span className="font-semibold text-gray-300">{state.config.role}</span>
                            <span className="text-slate-500 mx-2">•</span>
                            <span className="text-slate-400">{state.config.industry}</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <Zap size={14} className="text-emerald-400" />
                        <span>{state.messages.filter(m => m.role === 'user').length} responses</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button 
                        variant="secondary" 
                        onClick={() => setShowTranscript(!showTranscript)} 
                        className="p-2!"
                    >
                        <MessageSquare size={20} />
                    </Button>
                    <Button 
                        variant="secondary" 
                        onClick={() => setAudioEnabled(!audioEnabled)} 
                        className="p-2!"
                    >
                        {audioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    </Button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col lg:flex-row items-center justify-center w-full max-w-7xl z-10 gap-8 py-8">
                
                {/* Left: Interview Interface */}
                <div className="flex-1 flex flex-col items-center justify-center space-y-8 max-w-2xl">
                    
                    {/* Waveform Visualizer */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full"
                    >
                        <WaveformVisualizer 
                            audioLevel={audioLevel} 
                            isActive={isListening || isSpeaking} 
                        />
                    </motion.div>

                    {/* Current Question Display */}
                    <div className="text-center space-y-4 min-h-[140px] max-w-xl">
                        <AnimatePresence mode="wait">
                            {isProcessing ? (
                                <motion.div
                                    key="processing"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="space-y-3"
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                    <p className="text-slate-400">Analyzing your response...</p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="question"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-3"
                                >
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-500/10 border border-gray-500/30 text-gray-300 text-xs font-medium">
                                        {isSpeaking ? '🔊 Speaking' : '👂 Listening'}
                                    </div>
                                    <p className="text-xl md:text-2xl font-medium text-slate-100 leading-relaxed">
                                        {currentQuestion || "Ready to begin your interview?"}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Live transcript of what user is saying */}
                        <AnimatePresence>
                            {(transcript || interimTranscript) && isListening && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="px-6 py-4 bg-sky-500/5 border border-sky-500/20 rounded-xl"
                                >
                                    <p className="text-sky-300 text-sm italic">
                                        "{interimTranscript || transcript}"
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-6">
                        <Button
                            variant="danger"
                            onClick={endInterview}
                            className="px-6! py-3!"
                        >
                            <Square size={18} />
                            <span>End Interview</span>
                        </Button>

                        <MicrophoneButton
                            isListening={isListening}
                            onClick={toggleRecording}
                            audioLevel={audioLevel}
                        />
                    </div>

                    {/* Error Messages */}
                    {!hasRecognition && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm max-w-md text-center"
                        >
                            ⚠️ Speech Recognition not supported. Please use Chrome, Edge, or Safari.
                        </motion.div>
                    )}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm max-w-md text-center"
                        >
                            {error}
                        </motion.div>
                    )}
                </div>

                {/* Right: Transcript Panel */}
                <AnimatePresence>
                    {showTranscript && (
                        <motion.div
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 100 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            className="w-full lg:w-auto"
                        >
                            <TranscriptPanel 
                                messages={state.messages} 
                                interimTranscript={isListening ? interimTranscript : ''}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer Hint */}
            <div className="w-full max-w-7xl text-center text-slate-500 text-sm z-10">
                {isListening ? (
                    <p>🎤 Speak naturally... I'm listening</p>
                ) : isSpeaking ? (
                    <p>🔊 AI is speaking... Click mic when ready to respond</p>
                ) : (
                    <p>💡 Tip: Click the microphone to start speaking</p>
                )}
            </div>
        </div>
    );
};

export default Interview;
