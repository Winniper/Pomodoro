'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

type TimerMode = 'focus' | 'break';

interface TimerContextType {
    mode: TimerMode;
    setMode: (mode: TimerMode) => void;
    isRunning: boolean;
    timeRemaining: number;
    focusDuration: number;
    breakDuration: number;
    setFocusDuration: (duration: number) => void;
    setBreakDuration: (duration: number) => void;
    startTimer: () => void;
    stopTimer: () => void;
    resetTimer: () => void;
    progress: number;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export function TimerProvider({ children }: { children: React.ReactNode }) {
    const [mode, setModeState] = useState<TimerMode>('focus');
    const [isRunning, setIsRunning] = useState(false);
    const [focusDuration, setFocusDuration] = useState(25 * 60); // 25 minutes in seconds
    const [breakDuration, setBreakDuration] = useState(5 * 60); // 5 minutes in seconds
    const [timeRemaining, setTimeRemaining] = useState(focusDuration);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Track if session was saved to prevent duplicate saves
    const sessionSavedRef = useRef(false);

    // Initialize audio context
    useEffect(() => {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        return () => {
            audioContextRef.current?.close();
        };
    }, []);

    const playClickSound = useCallback(() => {
        const ctx = audioContextRef.current;
        if (!ctx) return;

        // Resume context if suspended (autoplay policy)
        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        // Create a master gain to control overall volume and prevent clipping
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.15, ctx.currentTime); // Low master volume
        masterGain.connect(ctx.destination);

        // Soft, pleasant click using filtered sine wave
        const click = ctx.createOscillator();
        const clickGain = ctx.createGain();
        const clickFilter = ctx.createBiquadFilter();

        click.connect(clickFilter);
        clickFilter.connect(clickGain);
        clickGain.connect(masterGain);

        click.type = 'sine';
        click.frequency.setValueAtTime(800, ctx.currentTime);
        click.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.08);

        // Soft lowpass filter to remove harsh frequencies
        clickFilter.type = 'lowpass';
        clickFilter.frequency.setValueAtTime(2000, ctx.currentTime);
        clickFilter.Q.setValueAtTime(0.5, ctx.currentTime);

        // Smooth envelope - gradual attack and release
        clickGain.gain.setValueAtTime(0, ctx.currentTime);
        clickGain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.005);
        clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

        click.start(ctx.currentTime);
        click.stop(ctx.currentTime + 0.12);

        // Subtle low-frequency body for warmth
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        const bodyFilter = ctx.createBiquadFilter();

        body.connect(bodyFilter);
        bodyFilter.connect(bodyGain);
        bodyGain.connect(masterGain);

        body.type = 'sine';
        body.frequency.setValueAtTime(120, ctx.currentTime);
        body.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.06);

        bodyFilter.type = 'lowpass';
        bodyFilter.frequency.setValueAtTime(150, ctx.currentTime);

        bodyGain.gain.setValueAtTime(0, ctx.currentTime);
        bodyGain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.01);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

        body.start(ctx.currentTime);
        body.stop(ctx.currentTime + 0.1);
    }, []);

    // Play alert sound when timer completes - gentle, musical chimes
    const playAlertSound = useCallback(() => {
        const ctx = audioContextRef.current;
        if (!ctx) return;

        // Resume context if suspended (autoplay policy)
        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        // Master gain for overall volume control
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.12, ctx.currentTime); // Gentle volume
        masterGain.connect(ctx.destination);

        // Pleasant ascending then descending chimes (C major arpeggio)
        const notes = [523, 659, 784, 1047, 784, 659, 523]; // C5, E5, G5, C6, G5, E5, C5

        notes.forEach((freq, index) => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(masterGain);

            oscillator.type = 'sine';
            const startTime = ctx.currentTime + index * 0.2;
            oscillator.frequency.setValueAtTime(freq, startTime);

            // Soft lowpass to round off harsh harmonics
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(freq * 3, startTime);
            filter.Q.setValueAtTime(0.7, startTime);

            // Gentle bell-like envelope with smooth attack
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.5, startTime + 0.02);
            gainNode.gain.setValueAtTime(0.45, startTime + 0.08);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

            oscillator.start(startTime);
            oscillator.stop(startTime + 0.65);

            // Subtle octave harmonic for richness (much quieter)
            const harmonic = ctx.createOscillator();
            const harmonicGain = ctx.createGain();
            const harmonicFilter = ctx.createBiquadFilter();

            harmonic.connect(harmonicFilter);
            harmonicFilter.connect(harmonicGain);
            harmonicGain.connect(masterGain);

            harmonic.type = 'sine';
            harmonic.frequency.setValueAtTime(freq * 2, startTime);

            harmonicFilter.type = 'lowpass';
            harmonicFilter.frequency.setValueAtTime(freq * 4, startTime);

            harmonicGain.gain.setValueAtTime(0, startTime);
            harmonicGain.gain.linearRampToValueAtTime(0.08, startTime + 0.02);
            harmonicGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

            harmonic.start(startTime);
            harmonic.stop(startTime + 0.45);
        });
    }, []);

    const setMode = useCallback((newMode: TimerMode) => {
        setModeState(newMode);
        setIsRunning(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setTimeRemaining(newMode === 'focus' ? focusDuration : breakDuration);
        // Reset saved flag when mode changes manually
        sessionSavedRef.current = false;
    }, [focusDuration, breakDuration]);

    const startTimer = useCallback(() => {
        playClickSound();
        setIsRunning(true);
    }, [playClickSound]);

    const stopTimer = useCallback(() => {
        playClickSound();
        setIsRunning(false);
    }, [playClickSound]);

    const resetTimer = useCallback(() => {
        playClickSound();
        setIsRunning(false);
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setTimeRemaining(mode === 'focus' ? focusDuration : breakDuration);
        // Reset saved flag when timer is reset
        sessionSavedRef.current = false;
    }, [mode, focusDuration, breakDuration, playClickSound]);

    // Update time remaining when duration changes (only when not running)
    const prevFocusDuration = useRef(focusDuration);
    const prevBreakDuration = useRef(breakDuration);

    useEffect(() => {
        // Only reset if duration settings actually changed, not on pause
        const focusChanged = prevFocusDuration.current !== focusDuration;
        const breakChanged = prevBreakDuration.current !== breakDuration;

        if (!isRunning && (focusChanged || breakChanged)) {
            setTimeRemaining(mode === 'focus' ? focusDuration : breakDuration);
        }

        prevFocusDuration.current = focusDuration;
        prevBreakDuration.current = breakDuration;
    }, [focusDuration, breakDuration, mode, isRunning]);

    // Save session to API when timer completes
    const saveSession = useCallback(async (type: 'focus' | 'break', duration: number) => {
        // Prevent duplicate saves
        if (sessionSavedRef.current) {
            console.debug('Session already saved, skipping duplicate');
            return;
        }
        sessionSavedRef.current = true;

        try {
            await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, duration }),
            });
        } catch (error) {
            // Silently fail - user might not be logged in
            console.debug('Session not saved (user may not be logged in):', error);
        }
    }, []);

    // Auto-switch mode when timer completes
    const switchToNextMode = useCallback(() => {
        // Save the completed session
        const completedDuration = mode === 'focus' ? focusDuration : breakDuration;
        saveSession(mode, completedDuration);

        playAlertSound();
        const nextMode = mode === 'focus' ? 'break' : 'focus';
        setModeState(nextMode);
        setTimeRemaining(nextMode === 'focus' ? focusDuration : breakDuration);
        // Reset the saved flag for the new session
        sessionSavedRef.current = false;
        // Auto-start the next timer
        setIsRunning(true);
    }, [mode, focusDuration, breakDuration, playAlertSound, saveSession]);

    // Timer countdown effect
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setTimeRemaining((prev) => {
                    if (prev <= 1) {
                        // Timer completed - will switch mode in next tick
                        setTimeout(() => switchToNextMode(), 0);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isRunning, switchToNextMode]);

    const totalDuration = mode === 'focus' ? focusDuration : breakDuration;
    const progress = totalDuration > 0 ? (timeRemaining / totalDuration) * 100 : 0;

    return (
        <TimerContext.Provider
            value={{
                mode,
                setMode,
                isRunning,
                timeRemaining,
                focusDuration,
                breakDuration,
                setFocusDuration,
                setBreakDuration,
                startTimer,
                stopTimer,
                resetTimer,
                progress,
            }}
        >
            {children}
        </TimerContext.Provider>
    );
}

export function useTimer() {
    const context = useContext(TimerContext);
    if (context === undefined) {
        throw new Error('useTimer must be used within a TimerProvider');
    }
    return context;
}
