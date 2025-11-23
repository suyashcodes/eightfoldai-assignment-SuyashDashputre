import React from 'react';
import { motion } from 'framer-motion';

export const Avatar = ({ isSpeaking, isListening }) => {
    return (
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
            {/* Outer Glow */}
            <motion.div
                animate={{
                    scale: isSpeaking ? [1, 1.2, 1] : 1,
                    opacity: isSpeaking ? [0.5, 0.2, 0.5] : 0.1,
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute inset-0 bg-sky-500 rounded-full blur-3xl"
            />

            {/* Listening Ring */}
            {isListening && (
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-[-10px] rounded-full border-2 border-dashed border-emerald-500/50"
                />
            )}

            {/* Core Avatar */}
            <div className="relative z-10 w-32 h-32 bg-slate-900 rounded-full border-4 border-slate-800 flex items-center justify-center overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-b from-sky-500/20 to-transparent" />

                {/* Abstract Face/Waveform */}
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <motion.div
                            key={i}
                            animate={{
                                height: isSpeaking ? [10, 40, 10] : 10,
                                backgroundColor: isSpeaking ? '#38bdf8' : '#475569'
                            }}
                            transition={{
                                duration: 0.5,
                                repeat: Infinity,
                                delay: i * 0.1,
                                ease: "easeInOut"
                            }}
                            className="w-2 rounded-full"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
