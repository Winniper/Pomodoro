'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTimer } from '@/context/TimerContext';

export default function Timer() {
    const {
        mode,
        setMode,
        isRunning,
        timeRemaining,
        startTimer,
        stopTimer,
        resetTimer,
        progress,
    } = useTimer();

    const [isTransitioning, setIsTransitioning] = useState(false);
    const prevModeRef = useRef(mode);

    // Trigger animation when mode changes
    useEffect(() => {
        if (prevModeRef.current !== mode) {
            setIsTransitioning(true);
            const timeout = setTimeout(() => setIsTransitioning(false), 500);
            prevModeRef.current = mode;
            return () => clearTimeout(timeout);
        }
    }, [mode]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // SVG circle properties - larger for premium feel
    const size = 300;
    const strokeWidth = 10;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className={`flex flex-col items-center gap-10 animate-fade-in ${isRunning ? 'timer-running' : ''}`}>
            {/* Mode Toggle */}
            <div className="mode-toggle">
                <button
                    className={mode === 'focus' ? 'active' : ''}
                    onClick={() => setMode('focus')}
                >
                    Focus
                </button>
                <button
                    className={mode === 'break' ? 'active break' : ''}
                    onClick={() => setMode('break')}
                >
                    Break
                </button>
            </div>

            {/* Timer Ring */}
            <div className={`timer-container relative ${isTransitioning ? 'mode-transitioning' : ''}`} style={{ width: size, height: size }}>
                <svg
                    className={`timer-ring ${mode === 'break' ? 'break-mode' : ''}`}
                    width={size}
                    height={size}
                >
                    {/* Gradient Definitions */}
                    <defs>
                        <linearGradient id="focusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="50%" stopColor="#60a5fa" />
                            <stop offset="100%" stopColor="#93c5fd" />
                        </linearGradient>
                        <linearGradient id="breakGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#22c55e" />
                            <stop offset="50%" stopColor="#4ade80" />
                            <stop offset="100%" stopColor="#86efac" />
                        </linearGradient>
                    </defs>

                    {/* Background ring */}
                    <circle
                        className="timer-ring-bg"
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        strokeWidth={strokeWidth}
                    />
                    {/* Progress ring */}
                    <circle
                        className={`timer-ring-progress ${mode}`}
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                    />
                </svg>

                {/* Time Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="timer-display text-7xl font-bold text-white">
                        {formatTime(timeRemaining)}
                    </span>
                    <span className={`timer-label text-base mt-3 font-medium uppercase tracking-widest ${mode === 'focus' ? 'focus-mode' : 'break-mode'}`}>
                        {mode === 'focus' ? 'Focus Time' : 'Break Time'}
                    </span>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-5">
                <button
                    className="btn-icon"
                    onClick={resetTimer}
                    title="Reset Timer"
                    aria-label="Reset Timer"
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                        <path d="M3 3v5h5" />
                    </svg>
                </button>

                <button
                    className="btn-primary"
                    onClick={isRunning ? stopTimer : startTimer}
                >
                    {isRunning ? 'Pause' : 'Start'}
                </button>
            </div>
        </div>
    );
}
