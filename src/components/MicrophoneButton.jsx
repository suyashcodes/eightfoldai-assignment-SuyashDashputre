import React from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff } from 'lucide-react';

export const MicrophoneButton = ({ isListening, onClick, audioLevel = 0 }) => {
    return (
        <motion.button
            onClick={onClick}
            className="relative"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            {/* Pulsing rings when listening */}
            {isListening && (
                <>
                    <motion.div
                        className="absolute inset-0 rounded-full bg-red-500/30"
                        animate={{
                            scale: [1, 1.5, 1],
                            opacity: [0.5, 0, 0.5]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                    <motion.div
                        className="absolute inset-0 rounded-full bg-red-400/20"
                        animate={{
                            scale: [1, 1.8, 1],
                            opacity: [0.3, 0, 0.3]
                        }}
                        transition={{
                            duration: 2,
                            delay: 0.5,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                </>
            )}

            {/* Main button with dynamic glow */}
            <motion.div
                className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isListening
                        ? 'bg-linear-to-br from-red-500 to-red-600 shadow-lg shadow-red-500/50'
                        : 'bg-linear-to-br from-gray-600 to-gray-700 shadow-lg shadow-gray-600/50'
                }`}
                animate={{
                    boxShadow: isListening 
                        ? `0 0 ${20 + audioLevel}px rgba(239, 68, 68, ${0.5 + audioLevel / 200})`
                        : '0 0 20px rgba(75, 85, 99, 0.5)'
                }}
            >
                {isListening ? (
                    <MicOff className="text-white" size={32} />
                ) : (
                    <Mic className="text-white" size={32} />
                )}
            </motion.div>
        </motion.button>
    );
};
