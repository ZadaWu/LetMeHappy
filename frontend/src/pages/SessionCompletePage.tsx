import { motion } from 'framer-motion';
import { Check, MessageCircle, PenLine, ChevronRight } from 'lucide-react';

interface SessionCompletePageProps {
  type: 'breathing' | 'exercise';
  duration: string;
  cycles: number;
  cyclesLabel?: string;
  stressChange: string;
  onChat: () => void;
  onJournal: () => void;
  onHome: () => void;
}

interface NextAction {
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
  action: () => void;
}

export function SessionCompletePage({
  type,
  duration,
  cycles,
  cyclesLabel,
  stressChange,
  onChat,
  onJournal,
  onHome,
}: SessionCompletePageProps) {
  const detailText = type === 'breathing'
    ? "You've completed your breathing exercise.\nYour mind is clearer now."
    : "You've completed your release exercise.\nGreat job channeling your energy.";

  const nextActions: NextAction[] = [
    {
      icon: MessageCircle,
      iconColor: '#C9A962',
      iconBg: '#C9A96220',
      title: 'Talk to Luna',
      description: "Share how you're feeling now",
      action: onChat,
    },
    {
      icon: PenLine,
      iconColor: '#7A9EBF',
      iconBg: '#7A9EBF20',
      title: 'Write in Journal',
      description: 'Record your thoughts and progress',
      action: onJournal,
    },
  ];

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
            background: 'radial-gradient(circle, #6E9E6E 0%, #4A7A4A 100%)',
            boxShadow: '0 0 60px 10px rgba(110, 158, 110, 0.19)',
          }}
        >
          <Check className="w-16 h-16 text-[var(--color-text-primary)]" />
        </div>

        {/* Text Area */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-serif text-4xl font-semibold text-[var(--color-text-primary)]">
            Well Done!
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center leading-relaxed max-w-[280px]">
            {detailText}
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
          <span className="font-serif text-[28px] font-semibold text-[#B85454]">
            {duration}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Duration</span>
        </div>
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#B85454]">
            {cycles}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">{cyclesLabel || 'Cycles'}</span>
        </div>
        <div className="flex-1 bg-[#242426] rounded-2xl p-5 flex flex-col items-center gap-2">
          <span className="font-serif text-[28px] font-semibold text-[#6E9E6E]">
            {stressChange}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">Stress Level</span>
        </div>
      </motion.div>

      {/* Next Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex flex-col gap-3 mt-8"
      >
        <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
          What's Next?
        </h3>
        {nextActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={action.action}
              className="w-full p-4 rounded-2xl bg-[#242426] flex items-center gap-3"
            >
              <div
                className="w-11 h-11 rounded-[22px] flex items-center justify-center"
                style={{ backgroundColor: action.iconBg }}
              >
                <div style={{ color: action.iconColor }}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-start gap-0.5">
                <span className="text-base font-medium text-[var(--color-text-primary)]">
                  {action.title}
                </span>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {action.description}
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
            </button>
          );
        })}
      </motion.div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Return Home Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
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
