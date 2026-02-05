import { motion } from 'framer-motion';
import { Flower2, PenLine, Quote } from 'lucide-react';

interface MeditationCompletePageProps {
  duration: string;
  totalSessions: number;
  totalTime: string;
  onJournal: () => void;
  onHome: () => void;
}

export function MeditationCompletePage({
  duration = '10:00',
  totalSessions = 15,
  totalTime = '3h',
  onJournal,
  onHome,
}: MeditationCompletePageProps) {
  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col px-6 pt-[60px] pb-10">
      {/* Header */}
      <header className="flex justify-center mb-8">
        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Session Complete
        </h1>
      </header>

      {/* Main Area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-8"
      >
        {/* Success Circle */}
        <div
          className="w-40 h-40 rounded-full flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle, #87CEEB 0%, #5BA3C0 100%)',
            boxShadow: '0 0 60px 10px rgba(135, 206, 235, 0.19)',
          }}
        >
          <Flower2 className="w-16 h-16 text-[var(--color-text-primary)]" />
        </div>

        {/* Text Area */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-serif text-[32px] font-semibold text-[var(--color-text-primary)]">
            Inner Peace Achieved
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center leading-relaxed max-w-[280px]">
            You've completed your meditation.{'\n'}Carry this calm with you.
          </p>
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex gap-3 mt-8"
      >
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#87CEEB]">
            {duration}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Duration</span>
        </div>
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#87CEEB]">
            {totalSessions}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Sessions</span>
        </div>
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#6E9E6E]">
            {totalTime}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Total Time</span>
        </div>
      </motion.div>

      {/* Quote Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-3 mt-8"
      >
        <Quote className="w-5 h-5 text-[#87CEEB]" />
        <p className="font-serif text-lg font-medium text-[var(--color-text-primary)] text-center leading-relaxed max-w-[280px]">
          "The mind is everything. What you think, you become."
        </p>
        <span className="text-xs text-[var(--color-text-muted)]">— Buddha</span>
      </motion.div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex flex-col gap-3"
      >
        <button
          onClick={onJournal}
          className="w-full h-14 rounded-[28px] flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(90deg, #87CEEB 0%, #5BA3C0 100%)',
          }}
        >
          <PenLine className="w-5 h-5 text-[var(--color-bg-primary)]" />
          <span className="text-base font-semibold text-[var(--color-bg-primary)]">
            Write in Journal
          </span>
        </button>

        <button
          onClick={onHome}
          className="w-full h-14 rounded-[28px] bg-[#242426] border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <span className="text-base font-medium text-[var(--color-text-primary)]">
            Return Home
          </span>
        </button>
      </motion.div>
    </div>
  );
}
