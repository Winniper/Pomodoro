'use client';

import React, { useState } from 'react';
import { useSession } from '@/lib/auth-client';
import DashboardModal from './DashboardModal';

export default function Navbar() {
    const { data: session, isPending } = useSession();
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 z-50 navbar-glass">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Left: Logo */}
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] bg-clip-text text-transparent">
                                Pomodoro
                            </h1>
                        </div>

                        {/* Right: Dashboard Button */}
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl glass hover:bg-[var(--glass-bg-hover)] transition-all"
                        >
                            {isPending ? (
                                <div className="w-5 h-5 rounded-full bg-[var(--foreground-subtle)] animate-pulse" />
                            ) : session?.user ? (
                                <>
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white text-sm font-medium">
                                        {session.user.name?.charAt(0).toUpperCase() || session.user.email?.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-sm text-[var(--foreground-muted)] hidden sm:block">Dashboard</span>
                                </>
                            ) : (
                                <>
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="text-[var(--foreground-muted)]"
                                    >
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                    <span className="text-sm text-[var(--foreground-muted)]">Sign in</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </nav>

            <DashboardModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
    );
}
