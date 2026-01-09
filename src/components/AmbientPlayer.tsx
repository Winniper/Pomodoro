'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AmbientSound {
    id: string;
    name: string;
}

// SVG Icon components for consistent theming
const SoundIcons: Record<string, React.ReactNode> = {
    rain: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="M8 19v1" /><path d="M8 14v1" /><path d="M16 19v1" /><path d="M16 14v1" /><path d="M12 21v1" /><path d="M12 16v1" />
        </svg>
    ),
    fire: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
    ),
    wind: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
            <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
            <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
        </svg>
    ),
    whitenoise: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M7 7h.01" /><path d="M17 7h.01" /><path d="M7 17h.01" /><path d="M17 17h.01" />
            <path d="M12 7v10" />
        </svg>
    ),
    ocean: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
            <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
            <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
        </svg>
    ),
};

const ambientSounds: AmbientSound[] = [
    { id: 'rain', name: 'Rain' },
    { id: 'fire', name: 'Fire' },
    { id: 'wind', name: 'Wind' },
    { id: 'whitenoise', name: 'Noise' },
    { id: 'ocean', name: 'Ocean' },
];

// Sound generator functions using Web Audio API
type SoundGenerator = (ctx: AudioContext, gainNode: GainNode) => (() => void);

const soundGenerators: Record<string, SoundGenerator> = {
    rain: (ctx, masterGain) => {
        // Rain: filtered noise with modulation
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 1500;

        const highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 400;

        noise.connect(lowpass);
        lowpass.connect(highpass);
        highpass.connect(masterGain);
        noise.start();

        return () => noise.stop();
    },

    fire: (ctx, masterGain) => {
        // Fire crackling: low frequency rumble + random crackles
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 200;

        const crackleGain = ctx.createGain();
        crackleGain.gain.value = 0.8;

        noise.connect(lowpass);
        lowpass.connect(crackleGain);
        crackleGain.connect(masterGain);
        noise.start();

        // Add random crackles
        let crackleInterval: NodeJS.Timeout;
        const addCrackles = () => {
            if (ctx.state === 'closed') return;
            const crackle = ctx.createOscillator();
            const crackleEnv = ctx.createGain();
            crackle.type = 'sawtooth';
            crackle.frequency.value = 100 + Math.random() * 200;
            crackleEnv.gain.setValueAtTime(0.15, ctx.currentTime);
            crackleEnv.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
            crackle.connect(crackleEnv);
            crackleEnv.connect(masterGain);
            crackle.start();
            crackle.stop(ctx.currentTime + 0.05);
            crackleInterval = setTimeout(addCrackles, 50 + Math.random() * 300);
        };
        addCrackles();

        return () => {
            noise.stop();
            clearTimeout(crackleInterval);
        };
    },

    wind: (ctx, masterGain) => {
        // Wind: modulated filtered noise
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = 400;
        bandpass.Q.value = 0.5;

        // LFO for wind modulation
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 0.2;
        lfoGain.gain.value = 300;
        lfo.connect(lfoGain);
        lfoGain.connect(bandpass.frequency);

        noise.connect(bandpass);
        bandpass.connect(masterGain);
        noise.start();
        lfo.start();

        return () => {
            noise.stop();
            lfo.stop();
        };
    },

    whitenoise: (ctx, masterGain) => {
        // Pure white noise
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const gain = ctx.createGain();
        gain.gain.value = 0.5;

        noise.connect(gain);
        gain.connect(masterGain);
        noise.start();

        return () => noise.stop();
    },

    ocean: (ctx, masterGain) => {
        // Ocean waves: modulated noise with slow rhythm
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 800;

        // Slow wave modulation
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 0.08; // Very slow waves
        lfoGain.gain.value = 0.4;

        const waveGain = ctx.createGain();
        waveGain.gain.value = 0.6;

        lfo.connect(lfoGain);
        lfoGain.connect(waveGain.gain);

        noise.connect(lowpass);
        lowpass.connect(waveGain);
        waveGain.connect(masterGain);
        noise.start();
        lfo.start();

        return () => {
            noise.stop();
            lfo.stop();
        };
    },
};

interface ActiveSound {
    cleanup: () => void;
    gainNode: GainNode;
}

export default function AmbientPlayer() {
    const [activeSounds, setActiveSounds] = useState<Set<string>>(new Set());
    const [volume, setVolume] = useState(0.5);
    const [isOpen, setIsOpen] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const activeSoundNodes = useRef<Map<string, ActiveSound>>(new Map());

    // Initialize audio context
    useEffect(() => {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

        return () => {
            activeSoundNodes.current.forEach(({ cleanup }) => cleanup());
            audioContextRef.current?.close();
        };
    }, []);

    // Start a sound
    const startSound = useCallback((soundId: string) => {
        const ctx = audioContextRef.current;
        if (!ctx || activeSoundNodes.current.has(soundId)) return;

        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        const gainNode = ctx.createGain();
        gainNode.gain.value = volume;
        gainNode.connect(ctx.destination);

        const generator = soundGenerators[soundId];
        if (generator) {
            const cleanup = generator(ctx, gainNode);
            activeSoundNodes.current.set(soundId, { cleanup, gainNode });
        }
    }, [volume]);

    // Stop a sound
    const stopSound = useCallback((soundId: string) => {
        const sound = activeSoundNodes.current.get(soundId);
        if (sound) {
            sound.cleanup();
            activeSoundNodes.current.delete(soundId);
        }
    }, []);

    // Update volume for all active sounds
    useEffect(() => {
        activeSoundNodes.current.forEach(({ gainNode }) => {
            gainNode.gain.value = volume;
        });
    }, [volume]);

    const toggleSound = (soundId: string) => {
        setActiveSounds((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(soundId)) {
                newSet.delete(soundId);
                stopSound(soundId);
            } else {
                newSet.add(soundId);
                // Start sound immediately when toggled on
                startSound(soundId);
            }
            return newSet;
        });
    };

    return (
        <div className="w-full animate-fade-in">
            <button
                className="w-full flex items-center justify-between p-4 glass rounded-2xl transition-all"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--glass-bg)] border border-[var(--glass-border)] flex items-center justify-center text-[var(--foreground-muted)]">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 18V5l12-2v13" />
                            <circle cx="6" cy="18" r="3" />
                            <circle cx="18" cy="16" r="3" />
                        </svg>
                    </div>
                    <span className="font-medium text-[var(--foreground-muted)]">Ambient Sounds</span>
                    {activeSounds.size > 0 && (
                        <span className="text-xs bg-[var(--accent-primary)] text-white px-2 py-0.5 rounded-full font-medium">
                            {activeSounds.size}
                        </span>
                    )}
                </div>
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`transition-transform duration-300 text-[var(--foreground-muted)] ${isOpen ? 'rotate-180' : ''}`}
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            <div className={`collapsible-panel ${isOpen ? 'open' : ''}`}>
                <div className="collapsible-panel-inner">
                    <div className="p-6 glass rounded-2xl space-y-6">
                        {/* Sound Cards Grid */}
                        <div className="grid grid-cols-5 gap-3">
                            {ambientSounds.map((sound) => (
                                <button
                                    key={sound.id}
                                    className={`sound-card ${activeSounds.has(sound.id) ? 'active' : ''}`}
                                    onClick={() => toggleSound(sound.id)}
                                >
                                    <span className="icon">{SoundIcons[sound.id]}</span>
                                    <span className="label">{sound.name}</span>
                                </button>
                            ))}
                        </div>

                        {/* Divider */}
                        <div className="h-px bg-[var(--glass-border)]"></div>

                        {/* Volume Control */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium flex items-center gap-2 text-[var(--foreground-muted)]">
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                                    </svg>
                                    Volume
                                </label>
                                <span className="text-sm text-[var(--accent-secondary)] font-bold tabular-nums">
                                    {Math.round(volume * 100)}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.01}
                                value={volume}
                                onChange={(e) => setVolume(parseFloat(e.target.value))}
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

