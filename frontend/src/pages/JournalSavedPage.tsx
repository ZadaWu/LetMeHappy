import { motion } from 'framer-motion';
import { BookHeart, BookOpen, Frown, Sun, Smile, Zap, CloudRain, Flame, ArrowRight } from 'lucide-react';

interface JournalSavedPageProps {
  wordCount: number;
  totalEntries: number;
  dayStreak: number;
  moodBefore?: string;
  moodAfter?: string;
  onViewAll: () => void;
  onHome: () => void;
}

const moodIcons: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  down: { icon: Frown, color: '#8A8A8A' },
  sad: { icon: CloudRain, color: '#7A9EBF' },
  peaceful: { icon: Sun, color: '#87CEEB' },
  happy: { icon: Smile, color: '#C9A962' },
  excited: { icon: Zap, color: '#6E9E6E' },
  angry: { icon: Flame, color: '#B85454' },
};

export function JournalSavedPage({
  wordCount,
  totalEntries,
  dayStreak,
  moodBefore = 'down',
  moodAfter = 'peaceful',
  onViewAll,
  onHome,
}: JournalSavedPageProps) {
  const beforeMood = moodIcons[moodBefore] || moodIcons.down;
  const afterMood = moodIcons[moodAfter] || moodIcons.peaceful;
  const BeforeIcon = beforeMood.icon;
  const AfterIcon = afterMood.icon;

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col px-6 pt-[60px] pb-10">
      {/* Header */}
      <header className="flex justify-center mb-8">
        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Entry Saved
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
            background: 'radial-gradient(circle, #C9A962 0%, #8B7A42 100%)',
            boxShadow: '0 0 60px 10px rgba(201, 169, 98, 0.19)',
          }}
        >
          <BookHeart className="w-16 h-16 text-[var(--color-text-primary)]" />
        </div>

        {/* Text Area */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-serif text-[32px] font-semibold text-[var(--color-text-primary)]">
            Beautifully Written
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center leading-relaxed max-w-[280px]">
            Your thoughts have been saved.{'\n'}Keep journaling to track your journey.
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
          <span className="font-serif text-[28px] font-semibold text-[#C9A962]">
            {wordCount}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Words</span>
        </div>
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#C9A962]">
            {totalEntries}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Entries</span>
        </div>
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#6E9E6E]">
            {dayStreak}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Day Streak</span>
        </div>
      </motion.div>

      {/* Mood Journey */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex flex-col gap-3 mt-8"
      >
        <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
          Today's Mood Journey
        </h3>
        <div className="bg-[#242426] rounded-2xl p-4 flex items-center justify-between">
          <div className="flex flex-col items-center gap-1">
            <div
              className="w-10 h-10 rounded-[20px] flex items-center justify-center"
              style={{ backgroundColor: `${beforeMood.color}20` }}
            >
              <div style={{ color: beforeMood.color }}>
                <BeforeIcon className="w-5 h-5" />
              </div>
            </div>
            <span className="text-[11px] text-[var(--color-text-muted)]">Before</span>
          </div>

          <ArrowRight className="w-6 h-6 text-[#3A3A3C]" />

          <div className="flex flex-col items-center gap-1">
            <div
              className="w-10 h-10 rounded-[20px] flex items-center justify-center"
              style={{ backgroundColor: `${afterMood.color}20` }}
            >
              <div style={{ color: afterMood.color }}>
                <AfterIcon className="w-5 h-5" />
              </div>
            </div>
            <span className="text-[11px] text-[var(--color-text-muted)]">After</span>
          </div>
        </div>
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
          onClick={onViewAll}
          className="w-full h-14 rounded-[28px] flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(90deg, #C9A962 0%, #8B7A42 100%)',
          }}
        >
          <BookOpen className="w-5 h-5 text-[var(--color-bg-primary)]" />
          <span className="text-base font-semibold text-[var(--color-bg-primary)]">
            View All Entries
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
