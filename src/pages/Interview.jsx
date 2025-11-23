import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterview } from '../context/InterviewContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { generateResponse } from '../services/ai';
import { Button } from '../components/Button';
import { WaveformVisualizer } from '../components/WaveformVisualizer';
import { TranscriptPanel } from '../components/TranscriptPanel';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Square, Volume2, VolumeX, MessageSquare, Zap } from 'lucide-react';

const Interview = () => {
    const navigate = useNavigate();
    const { state, dispatch } = useInterview();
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
    const lastTranscriptRef = useRef('');

    // Redirect if no config
    useEffect(() => {
        if (!state.config.role) {
            navigate('/setup');
        }
    }, [state.config, navigate]);

    // Initial Question
    useEffect(() => {
        if (state.status === 'active' && state.messages.length === 0 && !isProcessing) {
            startInterview();
        }
    }, [state.status]);

    // Handle completed speech (when user stops talking)
    useEffect(() => {
        if (transcript && transcript !== lastTranscriptRef.current && !isListening) {
            lastTranscriptRef.current = transcript;
            
            // Clear any existing timeout
            if (processingTimeout) {
                clearTimeout(processingTimeout);
            }

            // Wait a moment to ensure speech is complete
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

    const startInterview = async () => {
        setIsProcessing(true);
        const initialMessage = [
            { 
                role: 'user', 
                content: `Start the interview for a ${state.config.role} role. Ask me the first question. Keep it concise and professional.` 
            }
        ];

        const response = await generateResponse(initialMessage, state.config);

        if (response) {
            dispatch({ type: 'ADD_MESSAGE', payload: response });
            setCurrentQuestion(response.content);
            if (audioEnabled) {
                speak(response.content);
            }
        }
        setIsProcessing(false);
    };

    const handleUserResponse = async (userText) => {
        if (!userText.trim() || isProcessing) return;

        // Stop listening while processing
        if (isListening) {
            stopListening();
        }

        dispatch({ type: 'ADD_MESSAGE', payload: { role: 'user', content: userText } });
        setIsProcessing(true);

        const contextMessages = state.messages.concat({ role: 'user', content: userText });
        const response = await generateResponse(contextMessages, state.config);

        if (response) {
            dispatch({ type: 'ADD_MESSAGE', payload: response });
            setCurrentQuestion(response.content);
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

    const endInterview = () => {
        cancel();
        stopListening();
        dispatch({ type: 'END_INTERVIEW' });
        navigate('/feedback');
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
                    className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px]"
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
                            <span className="font-semibold text-sky-400">{state.config.role}</span>
                            <span className="text-slate-500 mx-2">•</span>
                            <span className="text-slate-400">{state.config.category}</span>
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
                                        <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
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
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-medium">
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
