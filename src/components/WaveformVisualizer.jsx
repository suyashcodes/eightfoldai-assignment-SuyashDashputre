import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const WaveformVisualizer = ({ audioLevel = 0, isActive = false }) => {
    const bars = 40;
    
    return (
        <div className="flex items-center justify-center gap-1 h-24">
            {Array.from({ length: bars }).map((_, i) => {
                const delay = i * 0.02;
                const baseHeight = 8;
                const heightMultiplier = isActive 
                    ? 1 + (audioLevel / 100) * Math.sin((i / bars) * Math.PI) * 2
                    : 0.3 + Math.random() * 0.2;
                
                return (
                    <motion.div
                        key={i}
                        className={`w-1 rounded-full transition-colors duration-300 ${
                            isActive ? 'bg-sky-400' : 'bg-slate-600'
                        }`}
                        animate={{
                            height: baseHeight * heightMultiplier,
                            opacity: isActive ? 0.8 + (audioLevel / 100) * 0.2 : 0.3
                        }}
                        transition={{
                            duration: 0.15,
                            delay: delay,
                            ease: 'easeInOut'
                        }}
                        style={{
                            minHeight: '4px'
                        }}
                    />
                );
            })}
        </div>
    );
};
