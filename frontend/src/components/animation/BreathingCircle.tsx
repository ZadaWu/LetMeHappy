import { motion, useAnimationControls } from 'framer-motion';
import { useEffect, useState, useCallback } from 'react';

type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

interface BreathingCircleProps {
  /** Whether breathing guide is active */
  isActive?: boolean;
  /** Inhale duration (seconds) */
  inhaleDuration?: number;
  /** Hold duration after inhale (seconds) */
  holdDuration?: number;
  /** Exhale duration (seconds) */
  exhaleDuration?: number;
  /** Rest duration after exhale (seconds) */
  restDuration?: number;
  /** Base circle size (px) */
  size?: number;
  /** Color theme */
  color?: string;
  /** Callback when a breath cycle completes */
  onCycleComplete?: () => void;
}

const phaseText: Record<BreathPhase, string> = {
  inhale: 'Breathe in...',
  hold: 'Hold...',
  exhale: 'Breathe out...',
  rest: 'Relax...',
};

export function BreathingCircle({
  isActive = true,
  inhaleDuration = 4,
  holdDuration = 2,
  exhaleDuration = 4,
  restDuration = 2,
  size = 200,
  color = 'var(--color-gold)',
  onCycleComplete,
}: BreathingCircleProps) {
  const [phase, setPhase] = useState<BreathPhase>('rest');
  const [cycleCount, setCycleCount] = useState(0);
  const controls = useAnimationControls();

  const runBreathCycle = useCallback(async () => {
    if (!isActive) return;

    // Inhale - expand - brighten
    setPhase('inhale');
    await controls.start({
      scale: 1.3,
      opacity: 1,
      boxShadow: `0 0 60px ${color}80`,
      transition: { duration: inhaleDuration, ease: 'easeInOut' },
    });

    // Hold
    if (holdDuration > 0) {
      setPhase('hold');
      await controls.start({
        scale: 1.3,
        transition: { duration: holdDuration },
      });
    }

    // Exhale - contract - dim
    setPhase('exhale');
    await controls.start({
      scale: 1,
      opacity: 0.6,
      boxShadow: `0 0 20px ${color}40`,
      transition: { duration: exhaleDuration, ease: 'easeInOut' },
    });

    // Rest
    if (restDuration > 0) {
      setPhase('rest');
      await controls.start({
        scale: 1,
        transition: { duration: restDuration },
      });
    }

    setCycleCount((c) => c + 1);
    onCycleComplete?.();
  }, [
    isActive,
    controls,
    inhaleDuration,
    holdDuration,
    exhaleDuration,
    restDuration,
    color,
    onCycleComplete,
  ]);

  useEffect(() => {
    if (!isActive) {
      controls.stop();
      setPhase('rest');
      return;
    }

    let isMounted = true;

    const loop = async () => {
      while (isMounted && isActive) {
        await runBreathCycle();
      }
    };

    loop();

    return () => {
      isMounted = false;
    };
  }, [isActive, runBreathCycle, controls]);

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      {/* Breathing Circle */}
      <div className="relative" style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Outer glow */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, #C9A96230 0%, transparent 70%)`,
          }}
          animate={{
            scale: phase === 'inhale' ? 1.5 : 1,
            opacity: phase === 'inhale' ? 0.8 : 0.3,
          }}
          transition={{ duration: inhaleDuration, ease: 'easeInOut' }}
        />

        {/* Main circle with gradient */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: size,
            height: size,
            top: '50%',
            left: '50%',
            x: '-50%',
            y: '-50%',
            background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)',
          }}
          initial={{ scale: 1, opacity: 0.6 }}
          animate={controls}
        />

        {/* Inner ring decoration */}
        <motion.div
          className="absolute rounded-full border-2"
          style={{
            width: size * 0.6,
            height: size * 0.6,
            top: '50%',
            left: '50%',
            x: '-50%',
            y: '-50%',
            borderColor: 'rgba(26, 26, 28, 0.3)',
          }}
          animate={{
            scale: phase === 'inhale' ? 1.2 : 1,
          }}
          transition={{ duration: inhaleDuration, ease: 'easeInOut' }}
        />
      </div>

      {/* Phase text */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.p
          key={phase}
          className="font-serif text-xl font-medium text-[var(--color-gold)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {phaseText[phase]}
        </motion.p>
        <p className="text-sm text-[var(--color-text-muted)] mt-2">
          {cycleCount} cycles completed
        </p>
      </motion.div>
    </div>
  );
}
