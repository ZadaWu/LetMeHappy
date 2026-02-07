import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Flame, Dumbbell, Wind, PenLine } from 'lucide-react';
import { logMeditationSession } from '../services/api';

interface ReleaseExercisePageProps {
  onBack: () => void;
  onComplete?: (payload: {
    duration: string;
    cycles: number;
    stressChange: string;
    type: 'breathing' | 'exercise';
    cyclesLabel: string;
  }) => void;
  onJournal?: () => void;
}

type ExerciseMode = 'breathing' | 'quick-workout' | 'scream-it-out';

interface ExercisePhase {
  duration: number;
  text: string;
}

interface ExerciseItem {
  mode: ExerciseMode | 'journal';
  sessionType?: 'breathing' | 'guided' | 'silent';
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  rhythmText?: string;
  phases?: ExercisePhase[];
}

const exercises: ExerciseItem[] = [
  {
    mode: 'quick-workout',
    sessionType: 'guided',
    icon: Dumbbell,
    title: 'Quick Workout',
    description: '5-minute high intensity training',
    rhythmText: 'Work 30s · Rest 15s',
    phases: [
      { duration: 30, text: 'Work' },
      { duration: 15, text: 'Rest' },
    ],
  },
  {
    mode: 'scream-it-out',
    sessionType: 'silent',
    icon: Wind,
    title: 'Scream It Out',
    description: 'Find a quiet place to let go',
    rhythmText: 'Prepare 3s · Release 6s · Recover 4s',
    phases: [
      { duration: 3, text: 'Prepare' },
      { duration: 6, text: 'Release' },
      { duration: 4, text: 'Recover' },
    ],
  },
  {
    mode: 'journal',
    icon: PenLine,
    title: 'Write It Down',
    description: 'Express your feelings in words',
  },
];

const breathingExercise: ExerciseItem = {
  mode: 'breathing',
  sessionType: 'breathing',
  icon: Flame,
  title: 'Breathe with the Rhythm',
  description: 'Deep breathing helps calm your emotions',
  rhythmText: 'Inhale 4s · Hold 4s · Exhale 4s',
  phases: [
    { duration: 4, text: 'Inhale' },
    { duration: 4, text: 'Hold' },
    { duration: 4, text: 'Exhale' },
  ],
};

export function ReleaseExercisePage({ onBack, onComplete, onJournal }: ReleaseExercisePageProps) {
  const [selectedMode, setSelectedMode] = useState<ExerciseMode>('breathing');
  const [isExercising, setIsExercising] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const phaseProgressRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedExercise = selectedMode === 'breathing'
    ? breathingExercise
    : exercises.find((item) => item.mode === selectedMode) ?? breathingExercise;
  const currentPhases = selectedExercise.phases ?? breathingExercise.phases!;
  const currentPhase = currentPhases[currentPhaseIndex] ?? currentPhases[0];
  const phaseScale = currentPhaseIndex === 0 ? 1.15 : currentPhaseIndex === currentPhases.length - 1 ? 0.85 : 1;
  const guideScale = currentPhaseIndex === 0 ? 1.2 : currentPhaseIndex === currentPhases.length - 1 ? 0.8 : 1;
  const elapsedLabel = `${Math.floor(elapsedSeconds / 60)}:${String(elapsedSeconds % 60).padStart(2, '0')}`;

  useEffect(() => {
    if (isExercising) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
        phaseProgressRef.current += 1;
        if (phaseProgressRef.current >= currentPhase.duration) {
          setCurrentPhaseIndex((i) => (i + 1) % currentPhases.length);
          phaseProgressRef.current = 0;
        }
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isExercising, currentPhase.duration, currentPhases.length]);

  const handleStart = (mode?: ExerciseMode) => {
    if (mode) {
      setSelectedMode(mode);
    }
    setIsExercising(true);
    setCurrentPhaseIndex(0);
    phaseProgressRef.current = 0;
    setElapsedSeconds(0);
    setSaveError(null);
  };

  const handleComplete = async () => {
    const seconds = Math.max(elapsedSeconds, 1);
    const minutes = Math.floor(seconds / 60);
    const remain = seconds % 60;
    const duration = `${minutes}:${String(remain).padStart(2, '0')}`;
    const cycleSeconds = currentPhases.reduce((sum, p) => sum + p.duration, 0);
    const cycles = Math.max(1, Math.floor(seconds / cycleSeconds));
    const stressDrop = Math.min(30, 5 + cycles * 2);
    const sessionType = selectedExercise.sessionType ?? 'breathing';

    setIsSaving(true);
    setSaveError(null);
    try {
      await logMeditationSession(seconds, {
        sessionType,
        completed: true,
      });
      onComplete?.({
        duration,
        cycles,
        stressChange: `-${stressDrop}%`,
        type: selectedMode === 'breathing' ? 'breathing' : 'exercise',
        cyclesLabel: selectedMode === 'breathing' ? 'Breath Cycles' : 'Rounds',
      });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save session.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExerciseClick = (index: number) => {
    const exercise = exercises[index];
    if (!exercise) return;

    if (exercise.mode === 'journal') {
      if (onJournal) {
        onJournal();
      }
      return;
    }

    handleStart(exercise.mode as ExerciseMode);
  };

  const handlePrimaryAction = () => {
    if (isSaving) return;
    if (isExercising) {
      void handleComplete();
      return;
    }
    handleStart();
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
                    scale: phaseScale,
                  }
                : {}
            }
            transition={{ duration: currentPhase.duration, ease: 'easeInOut' }}
          >
            <Flame className="w-16 h-16 text-[var(--color-text-primary)]" />
          </motion.div>

          <h2 className="font-serif text-[28px] font-semibold text-[var(--color-text-primary)] text-center">
            {selectedExercise.title}
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center">
            {selectedExercise.description}
          </p>
        </div>

        {/* Breathing Guide */}
        <div className="flex flex-col items-center gap-4 p-6">
          <button onClick={handlePrimaryAction} className="rounded-full">
            <motion.div
              className="w-[120px] h-[120px] rounded-full border-[3px] border-[#B85454] flex items-center justify-center"
              animate={
                isExercising
                  ? {
                      scale: guideScale,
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
          </button>
          <p className="text-sm text-[var(--color-text-muted)]">
            {selectedExercise.rhythmText}
          </p>
          {isExercising ? (
            <p className="text-xs text-[#B85454]">Elapsed {elapsedLabel}</p>
          ) : null}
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
                className="w-full p-4 rounded-2xl bg-[#242426] flex items-center gap-3 border"
                style={{
                  borderColor:
                    selectedMode === exercise.mode ? 'rgba(184, 84, 84, 0.7)' : 'rgba(58, 58, 60, 1)',
                }}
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

        {saveError ? (
          <p className="text-sm text-[#D97A7A] text-center">{saveError}</p>
        ) : null}

        {/* Start Button */}
        <button
          onClick={handlePrimaryAction}
          disabled={isSaving}
          className="w-full h-14 rounded-[28px] flex items-center justify-center"
          style={{
            background: 'linear-gradient(90deg, #B85454 0%, #8B3A3A 100%)',
            opacity: isSaving ? 0.7 : 1,
          }}
        >
          <span className="text-base font-semibold text-[var(--color-text-primary)]">
            {isSaving ? 'Saving...' : isExercising ? 'Complete Session' : 'Start Exercise'}
          </span>
        </button>
      </main>
    </div>
  );
}
