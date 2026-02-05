import { motion } from 'framer-motion';
import { Check, TrendingUp, Flame, PenLine, ChevronRight } from 'lucide-react';

interface CheckInSuccessPageProps {
  goalName: string;
  progressBefore: number;
  progressAfter: number;
  dayStreak: number;
  onLogProgress: () => void;
  onHome: () => void;
}

export function CheckInSuccessPage({
  goalName = 'Learn a New Language',
  progressBefore = 60,
  progressAfter = 65,
  dayStreak = 8,
  onLogProgress,
  onHome,
}: CheckInSuccessPageProps) {
  const progressGain = progressAfter - progressBefore;

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col px-6 pt-[60px] pb-10">
      {/* Header */}
      <header className="flex justify-center mb-8">
        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Check In Complete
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
            background: 'radial-gradient(circle, #6E9E6E 0%, #4A7A4A 100%)',
            boxShadow: '0 0 60px 10px rgba(110, 158, 110, 0.19)',
          }}
        >
          <Check className="w-16 h-16 text-[var(--color-text-primary)]" />
        </div>

        {/* Text Area */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-serif text-[32px] font-semibold text-[var(--color-text-primary)]">
            Great Progress!
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center leading-relaxed max-w-[280px]">
            You're one step closer to your goal.{'\n'}Keep up the amazing work!
          </p>
        </div>
      </motion.div>

      {/* Progress Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-[#242426] rounded-2xl p-5 mt-8 flex flex-col items-center gap-4"
      >
        <span className="text-base font-semibold text-[var(--color-text-primary)]">
          {goalName}
        </span>

        {/* Progress Bar */}
        <div className="w-full flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--color-text-muted)]">
              Before: {progressBefore}%
            </span>
            <span className="text-xs font-semibold text-[#6E9E6E]">
              Now: {progressAfter}%
            </span>
          </div>
          <div className="w-full h-2 bg-[#3A3A3C] rounded">
            <div
              className="h-full rounded"
              style={{
                width: `${progressAfter}%`,
                background: 'linear-gradient(90deg, #6E9E6E 0%, #4A7A4A 100%)',
              }}
            />
          </div>
        </div>

        {/* Progress Gain Badge */}
        <div className="flex items-center gap-1.5 bg-[#6E9E6E20] rounded-[20px] px-4 py-2">
          <TrendingUp className="w-4 h-4 text-[#6E9E6E]" />
          <span className="text-[13px] font-semibold text-[#6E9E6E]">
            +{progressGain}% Progress
          </span>
        </div>
      </motion.div>

      {/* Streak Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-[#C9A96215] rounded-2xl p-5 mt-4 flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-[28px] bg-[#C9A962] flex items-center justify-center">
          <Flame className="w-7 h-7 text-[var(--color-bg-primary)]" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-serif text-2xl font-semibold text-[#C9A962]">
            {dayStreak} Day Streak!
          </span>
          <span className="text-[13px] text-[var(--color-text-muted)]">
            You're on fire! Keep the momentum going.
          </span>
        </div>
      </motion.div>

      {/* Next Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex flex-col gap-3 mt-6"
      >
        <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
          What's Next?
        </h3>
        <button
          onClick={onLogProgress}
          className="w-full bg-[#242426] rounded-xl p-3.5 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-[20px] bg-[#7A9EBF20] flex items-center justify-center">
            <PenLine className="w-[18px] h-[18px] text-[#7A9EBF]" />
          </div>
          <div className="flex-1 flex flex-col items-start gap-0.5">
            <span className="text-sm font-medium text-[var(--color-text-primary)]">
              Log Your Progress
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              Write about what you learned today
            </span>
          </div>
          <ChevronRight className="w-[18px] h-[18px] text-[var(--color-text-muted)]" />
        </button>
      </motion.div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Return Home Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        onClick={onHome}
        className="w-full h-14 rounded-[28px] flex items-center justify-center"
        style={{
          background: 'linear-gradient(90deg, #6E9E6E 0%, #4A7A4A 100%)',
        }}
      >
        <span className="text-base font-semibold text-[var(--color-text-primary)]">
          Return Home
        </span>
      </motion.button>
    </div>
  );
}
