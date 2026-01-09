'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signIn, signUp, signOut } from '@/lib/auth-client';

interface DashboardModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface Stats {
    totalFocusTime: number;
    totalBreakTime: number;
    focusSessions: number;
    breakSessions: number;
    dailyStats: Record<string, { focus: number; break: number }>;
}

export default function DashboardModal({ isOpen, onClose }: DashboardModalProps) {
    const { data: session, isPending } = useSession();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);

    // Fetch stats when logged in
    useEffect(() => {
        if (session?.user && isOpen) {
            setLoadingStats(true);
            fetch('/api/sessions')
                .then((res) => res.json())
                .then((data) => {
                    if (!data.error) {
                        setStats(data);
                    }
                })
                .catch(console.error)
                .finally(() => setLoadingStats(false));
        }
    }, [session, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                const result = await signIn.email({
                    email,
                    password,
                });
                if (result.error) {
                    setError(result.error.message || 'Login failed');
                }
            } else {
                const result = await signUp.email({
                    email,
                    password,
                    name: name || email.split('@')[0],
                });
                if (result.error) {
                    setError(result.error.message || 'Registration failed');
                }
            }
        } catch (err) {
            setError('An unexpected error occurred');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSignOut = async () => {
        await signOut();
        setStats(null);
    };

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        if (hours > 0) {
            return `${hours}h ${mins}m`;
        }
        return `${mins}m`;
    };

    // Generate last 7 days for chart
    const getLast7Days = () => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toISOString().split('T')[0]);
        }
        return days;
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-strong" onClick={(e) => e.stopPropagation()}>
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </button>

                {isPending ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="loading-spinner" />
                    </div>
                ) : session?.user ? (
                    /* Logged in - Show Dashboard */
                    <div className="space-y-6">
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white text-2xl font-bold mb-3">
                                {session.user.name?.charAt(0).toUpperCase() || session.user.email?.charAt(0).toUpperCase()}
                            </div>
                            <h2 className="text-xl font-semibold">{session.user.name || 'User'}</h2>
                            <p className="text-sm text-[var(--foreground-muted)]">{session.user.email}</p>
                        </div>

                        {loadingStats ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="loading-spinner" />
                            </div>
                        ) : stats ? (
                            <>
                                {/* Stats Summary */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="stat-card">
                                        <div className="stat-value text-[var(--accent-primary)]">
                                            {formatTime(stats.totalFocusTime)}
                                        </div>
                                        <div className="stat-label">Focus Time</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-value text-[var(--success)]">
                                            {stats.focusSessions}
                                        </div>
                                        <div className="stat-label">Sessions</div>
                                    </div>
                                </div>

                                {/* 7-Day Chart */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-medium text-[var(--foreground-muted)]">Last 7 Days</h3>
                                    <div className="chart-container">
                                        {getLast7Days().map((day) => {
                                            const dayStats = stats.dailyStats[day];
                                            const focusMins = dayStats ? Math.round(dayStats.focus / 60) : 0;
                                            const maxMins = 180; // 3 hours max for scale
                                            const height = Math.min((focusMins / maxMins) * 100, 100);

                                            return (
                                                <div key={day} className="chart-bar-container">
                                                    <div className="chart-bar-wrapper">
                                                        <div
                                                            className="chart-bar"
                                                            style={{ height: `${Math.max(height, 4)}%` }}
                                                            title={`${focusMins} min`}
                                                        />
                                                    </div>
                                                    <span className="chart-label">
                                                        {new Date(day).toLocaleDateString('en', { weekday: 'short' }).charAt(0)}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8 text-[var(--foreground-muted)]">
                                <p>No sessions recorded yet.</p>
                                <p className="text-sm mt-1">Complete a focus session to see your stats!</p>
                            </div>
                        )}

                        <button onClick={handleSignOut} className="w-full btn-secondary">
                            Sign Out
                        </button>
                    </div>
                ) : (
                    /* Not logged in - Show Auth Form */
                    <div className="space-y-6">
                        <div className="text-center">
                            <h2 className="text-2xl font-bold">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                            <p className="text-sm text-[var(--foreground-muted)] mt-1">
                                {isLogin ? 'Sign in to track your progress' : 'Join to save your stats'}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {!isLogin && (
                                <div>
                                    <label className="block text-sm font-medium mb-2">Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="auth-input"
                                        placeholder="Your name"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="auth-input"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="auth-input pr-12"
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-all duration-200 hover:scale-110 focus:outline-none rounded p-1"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? (
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="text-red-400 text-sm text-center">{error}</div>
                            )}

                            <button type="submit" className="w-full btn-primary" disabled={loading}>
                                {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                            </button>
                        </form>

                        <div className="text-center">
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError('');
                                }}
                                className="text-sm text-[var(--accent-secondary)] hover:underline"
                            >
                                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
