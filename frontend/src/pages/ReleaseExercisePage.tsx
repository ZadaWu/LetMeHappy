import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Flame, Dumbbell, Wind, PenLine } from 'lucide-react';

interface ReleaseExercisePageProps {
  onBack: () => void;
  onJournal?: () => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale';

const breathPhases: { phase: BreathPhase; duration: number; text: string }[] = [
  { phase: 'inhale', duration: 4, text: 'Inhale' },
  { phase: 'hold', duration: 4, text: 'Hold' },
  { phase: 'exhale', duration: 4, text: 'Exhale' },
];

interface ExerciseItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

const exercises: ExerciseItem[] = [
  {
    icon: Dumbbell,
    title: 'Quick Workout',
    description: '5-minute high intensity training',
  },
  {
    icon: Wind,
    title: 'Scream It Out',
    description: 'Find a quiet place to let go',
  },
  {
    icon: PenLine,
    title: 'Write It Down',
    description: 'Express your feelings in words',
  },
];

export function ReleaseExercisePage({ onBack, onJournal }: ReleaseExercisePageProps) {
  const [isExercising, setIsExercising] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const phaseProgressRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentPhase = breathPhases[currentPhaseIndex];

  useEffect(() => {
    if (isExercising) {
      intervalRef.current = setInterval(() => {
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
  }, [isExercising, currentPhase.duration]);

  const handleStart = () => {
    setIsExercising(true);
    setCurrentPhaseIndex(0);
    phaseProgressRef.current = 0;
  };

  const handleExerciseClick = (index: number) => {
    if (index === 2 && onJournal) {
      onJournal();
    } else {
      handleStart();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-4 pt-[60px] pb-4 px-7">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-[20px] bg-[#242426] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <div className="flex-1 flex flex-col">
          <h1 className="font-serif text-xl font-semibold text-[var(--color-text-primary)]">
            Release Exercise
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Let Go of Tension
          </p>
        </div>

        <div className="w-10 h-10" />
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col px-7 py-5 gap-6">
        {/* Exercise Area */}
        <div className="flex flex-col items-center gap-6">
          <motion.div
            className="w-40 h-40 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle, #B85454 0%, #8B3A3A 100%)',
              boxShadow: '0 0 60px 10px rgba(184, 84, 84, 0.25)',
            }}
            animate={
              isExercising
                ? {
                    scale: currentPhase.phase === 'inhale' ? 1.15 : currentPhase.phase === 'exhale' ? 0.85 : 1,
                  }
                : {}
            }
            transition={{ duration: currentPhase.duration, ease: 'easeInOut' }}
          >
            <Flame className="w-16 h-16 text-[var(--color-text-primary)]" />
          </motion.div>

          <h2 className="font-serif text-[28px] font-semibold text-[var(--color-text-primary)] text-center">
            Breathe with the Rhythm
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center">
            Deep breathing helps calm your emotions
          </p>
        </div>

        {/* Breathing Guide */}
        <div className="flex flex-col items-center gap-4 p-6">
          <motion.div
            className="w-[120px] h-[120px] rounded-full border-[3px] border-[#B85454] flex items-center justify-center"
            animate={
              isExercising
                ? {
                    scale: currentPhase.phase === 'inhale' ? 1.2 : currentPhase.phase === 'exhale' ? 0.8 : 1,
                  }
                : {}
            }
            transition={{ duration: currentPhase.duration, ease: 'easeInOut' }}
          >
            <div className="w-20 h-20 rounded-full bg-[#B85454]/20 flex items-center justify-center">
              <span className="text-[var(--color-text-primary)] font-medium">
                {isExercising ? currentPhase.text : 'Start'}
              </span>
            </div>
          </motion.div>
          <p className="text-sm text-[var(--color-text-muted)]">
            Inhale 4s · Hold 4s · Exhale 4s
          </p>
        </div>

        {/* Exercise List */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
            More Ways to Release
          </h3>
          {exercises.map((exercise, index) => {
            const Icon = exercise.icon;
            return (
              <button
                key={index}
                onClick={() => handleExerciseClick(index)}
                className="w-full p-4 rounded-2xl bg-[#242426] flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-[22px] bg-[#B85454]/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#B85454]" />
                </div>
                <div className="flex-1 flex flex-col items-start gap-0.5">
                  <span className="text-base font-medium text-[var(--color-text-primary)]">
                    {exercise.title}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {exercise.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Start Button */}
        <button
          onClick={handleStart}
          className="w-full h-14 rounded-[28px] flex items-center justify-center"
          style={{
            background: 'linear-gradient(90deg, #B85454 0%, #8B3A3A 100%)',
          }}
        >
          <span className="text-base font-semibold text-[var(--color-text-primary)]">
            {isExercising ? 'Restart Exercise' : 'Start Exercise'}
          </span>
        </button>
      </main>
    </div>
  );
}
