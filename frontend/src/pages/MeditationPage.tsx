import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { X, SkipBack, Pause, Play, SkipForward } from 'lucide-react';

interface MeditationPageProps {
  onBack: () => void;
  onComplete: (durationSeconds: number) => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

const breathPhases: { phase: BreathPhase; duration: number; text: string }[] = [
  { phase: 'inhale', duration: 4, text: 'Breathe In...' },
  { phase: 'hold', duration: 2, text: 'Hold...' },
  { phase: 'exhale', duration: 4, text: 'Breathe Out...' },
  { phase: 'rest', duration: 2, text: 'Rest...' },
];

export function MeditationPage({ onBack, onComplete }: MeditationPageProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(5 * 60); // 5 minutes in seconds
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const phaseProgressRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentPhase = breathPhases[currentPhaseIndex];
  const totalDuration = 5 * 60;
  const progress = ((totalDuration - timeRemaining) / totalDuration) * 360;

  useEffect(() => {
    if (isPlaying && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => Math.max(0, prev - 1));
        phaseProgressRef.current += 1;
        if (phaseProgressRef.current >= currentPhase.duration) {
          setCurrentPhaseIndex((i) => (i + 1) % breathPhases.length);
          phaseProgressRef.current = 0;
        }
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, timeRemaining, currentPhase.duration]);

  useEffect(() => {
    if (timeRemaining === 0) {
      onComplete(totalDuration);
    }
  }, [timeRemaining, onComplete, totalDuration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const resetSession = () => {
    setTimeRemaining(5 * 60);
    setCurrentPhaseIndex(0);
    phaseProgressRef.current = 0;
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <X className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Meditation
        </h1>

        <div className="w-11 h-11" />
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-7 gap-10">
        {/* Timer Area */}
        <div className="relative w-[240px] h-[240px]">
          {/* Outer Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="120"
              cy="120"
              r="116"
              fill="none"
              stroke="#3A3A3C"
              strokeWidth="4"
            />
            <circle
              cx="120"
              cy="120"
              r="116"
              fill="none"
              stroke="url(#meditationGradient)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(progress / 360) * 729} 729`}
            />
            <defs>
              <linearGradient id="meditationGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#87CEEB" />
                <stop offset="100%" stopColor="#5BA3C0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Inner Circle */}
          <div className="absolute top-5 left-5 w-[200px] h-[200px] rounded-full bg-[#242426] flex flex-col items-center justify-center gap-2">
            <span className="font-serif text-[56px] font-light text-[var(--color-text-primary)]">
              {formatTime(timeRemaining)}
            </span>
            <span className="text-[13px] text-[var(--color-text-muted)]">
              remaining
            </span>
          </div>
        </div>

        {/* Session Info */}
        <div className="flex flex-col items-center gap-2">
          <h2 className="font-serif text-[28px] font-light text-[var(--color-text-primary)]">
            Deep Breathing
          </h2>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            5 minute session · Calm your mind
          </p>
        </div>

        {/* Breath Guide */}
        <motion.div
          className="flex flex-col items-center gap-4"
          animate={{
            scale: currentPhase.phase === 'inhale' ? 1.1 : currentPhase.phase === 'exhale' ? 0.9 : 1,
          }}
          transition={{ duration: currentPhase.duration, ease: 'easeInOut' }}
        >
          <span
            className="font-serif text-2xl font-light"
            style={{ color: '#87CEEB' }}
          >
            {currentPhase.text}
          </span>
          <div className="flex gap-2">
            {breathPhases.map((_, index) => (
              <div
                key={index}
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: index <= currentPhaseIndex ? '#87CEEB' : '#3A3A3C',
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          <button
            onClick={resetSession}
            className="w-14 h-14 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
          >
            <SkipBack className="w-6 h-6 text-[var(--color-text-muted)]" />
          </button>

          <button
            onClick={togglePlay}
            className="w-[72px] h-[72px] rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #87CEEB 0%, #5BA3C0 100%)',
            }}
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 text-[var(--color-bg-primary)]" />
            ) : (
              <Play className="w-7 h-7 text-[var(--color-bg-primary)] ml-1" />
            )}
          </button>

          <button
            onClick={() => onComplete(totalDuration - timeRemaining)}
            className="w-14 h-14 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
          >
            <SkipForward className="w-6 h-6 text-[var(--color-text-muted)]" />
          </button>
        </div>
      </main>
    </div>
  );
}
