import { TimerProvider } from '@/context/TimerContext';
import Timer from '@/components/Timer';
import Settings from '@/components/Settings';
import AmbientPlayer from '@/components/AmbientPlayer';

export default function Home() {
  return (
    <TimerProvider>
      <div className="gradient-bg" />
      <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-lg flex flex-col items-center gap-8 mt-16">
          {/* Tagline */}
          <p className="text-[var(--foreground-muted)] text-sm sm:text-base font-medium tracking-wide text-center">
            Stay focused. Take breaks. Get things done.
          </p>

          {/* Main Timer Card */}
          <div className="glass-strong p-8 sm:p-12 w-full flex flex-col items-center">
            <Timer />
          </div>

          {/* Settings & Ambient Sound Panels */}
          <div className="w-full flex flex-col gap-4">
            <Settings />
            <AmbientPlayer />
          </div>

          {/* Footer */}
          <footer className="text-center text-xs text-[var(--foreground-subtle)] pt-6 pb-4">
            <p className="tracking-widest uppercase">Focus • Rest • Repeat</p>
          </footer>
        </div>
      </main>
    </TimerProvider>
  );
}

