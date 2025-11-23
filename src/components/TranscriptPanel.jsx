import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Bot } from 'lucide-react';

export const TranscriptPanel = ({ messages, interimTranscript }) => {
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, interimTranscript]);

    return (
        <div className="w-full max-w-3xl h-[400px] bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-sm font-medium text-slate-300">Interview Transcript</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
                <AnimatePresence mode="popLayout">
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.3 }}
                            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                            <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                msg.role === 'user' 
                                    ? 'bg-sky-500/20 text-sky-400' 
                                    : 'bg-purple-500/20 text-purple-400'
                            }`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            
                            <div className={`flex-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                <div className={`inline-block px-4 py-3 rounded-2xl max-w-[80%] ${
                                    msg.role === 'user'
                                        ? 'bg-sky-500/20 text-slate-100 rounded-tr-sm'
                                        : 'bg-slate-800/50 text-slate-200 rounded-tl-sm'
                                }`}>
                                    <p className="text-sm leading-relaxed">{msg.content}</p>
                                </div>
                                <div className="text-xs text-slate-500 mt-1 px-2">
                                    {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {/* Interim transcript while speaking */}
                    {interimTranscript && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-3 flex-row-reverse"
                        >
                            <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-sky-500/20 text-sky-400">
                                <User size={16} />
                            </div>
                            <div className="flex-1 text-right">
                                <div className="inline-block px-4 py-3 rounded-2xl max-w-[80%] bg-sky-500/10 text-slate-300 rounded-tr-sm border border-sky-500/30">
                                    <p className="text-sm leading-relaxed italic">{interimTranscript}</p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>
        </div>
    );
};
