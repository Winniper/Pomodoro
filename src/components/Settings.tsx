'use client';

import React, { useState } from 'react';
import { useTimer } from '@/context/TimerContext';

export default function Settings() {
    const {
        focusDuration,
        breakDuration,
        setFocusDuration,
        setBreakDuration,
    } = useTimer();

    const [isOpen, setIsOpen] = useState(false);

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        return `${mins} min`;
    };

    return (
        <div className="w-full animate-fade-in">
            <button
                className="w-full flex items-center justify-between p-4 glass rounded-2xl transition-all"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--glass-bg)] border border-[var(--glass-border)] flex items-center justify-center">
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="var(--foreground-muted)"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    </div>
                    <span className="font-medium text-[var(--foreground-muted)]">Timer Settings</span>
                </div>
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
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
                        {/* Focus Duration */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]"></span>
                                    Focus Duration
                                </label>
                                <span className="text-sm text-[var(--accent-primary)] font-bold tabular-nums">
                                    {formatDuration(focusDuration)}
                                </span>
                            </div>
                            <input
                                type="range"
                                min={60}
                                max={3600}
                                step={60}
                                value={focusDuration}
                                onChange={(e) => setFocusDuration(parseInt(e.target.value))}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-[var(--foreground-subtle)]">
                                <span>1 min</span>
                                <span>60 min</span>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="h-px bg-[var(--glass-border)]"></div>

                        {/* Break Duration */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-[var(--success)]"></span>
                                    Break Duration
                                </label>
                                <span className="text-sm text-[var(--success)] font-bold tabular-nums">
                                    {formatDuration(breakDuration)}
                                </span>
                            </div>
                            <input
                                type="range"
                                min={60}
                                max={1800}
                                step={60}
                                value={breakDuration}
                                onChange={(e) => setBreakDuration(parseInt(e.target.value))}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-[var(--foreground-subtle)]">
                                <span>1 min</span>
                                <span>30 min</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
