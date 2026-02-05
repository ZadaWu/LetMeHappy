import { motion } from 'framer-motion';
import {
  BellRing,
  Target,
  Repeat,
  AlarmClock,
  Bell,
  CalendarCheck,
} from 'lucide-react';

interface ReminderSavedPageProps {
  goalName: string;
  frequency: string;
  time: string;
  notifications: string;
  nextReminderTime: string;
  onViewGoal: () => void;
  onHome: () => void;
}

interface DetailRow {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  valueColor?: string;
}

export function ReminderSavedPage({
  goalName = 'Learn a New Language',
  frequency = 'Daily',
  time = '09:00 AM',
  notifications = 'Push, Sound',
  nextReminderTime = 'Tomorrow at 09:00 AM',
  onViewGoal,
  onHome,
}: ReminderSavedPageProps) {
  const details: DetailRow[] = [
    { icon: Target, label: 'Goal', value: goalName },
    { icon: Repeat, label: 'Frequency', value: frequency, valueColor: '#C9A962' },
    { icon: AlarmClock, label: 'Time', value: time },
    { icon: Bell, label: 'Notifications', value: notifications },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col px-6 pt-[60px] pb-10">
      {/* Header */}
      <header className="flex justify-center mb-8">
        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Reminder Set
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
          <BellRing className="w-16 h-16 text-[var(--color-text-primary)]" />
        </div>

        {/* Text Area */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-serif text-[32px] font-semibold text-[var(--color-text-primary)]">
            You're All Set!
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center leading-relaxed max-w-[280px]">
            We'll remind you to work on your goal.{'\n'}Stay consistent, stay focused.
          </p>
        </div>
      </motion.div>

      {/* Reminder Details Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-[#242426] rounded-2xl p-5 mt-8 flex flex-col gap-4"
      >
        <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
          Reminder Details
        </h3>

        {details.map((detail, index) => {
          const Icon = detail.icon;
          return (
            <div
              key={index}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-[18px] h-[18px] text-[var(--color-text-muted)]" />
                <span className="text-sm text-[var(--color-text-muted)]">
                  {detail.label}
                </span>
              </div>
              <span
                className="text-sm font-medium"
                style={{ color: detail.valueColor || 'var(--color-text-primary)' }}
              >
                {detail.value}
              </span>
            </div>
          );
        })}
      </motion.div>

      {/* Next Reminder Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-[#6E9E6E20] rounded-2xl p-4 mt-4 flex items-center gap-3"
      >
        <CalendarCheck className="w-6 h-6 text-[#6E9E6E]" />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-[var(--color-text-primary)]">
            Next Reminder
          </span>
          <span className="text-xs text-[#6E9E6E]">
            {nextReminderTime}
          </span>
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
          onClick={onViewGoal}
          className="w-full h-14 rounded-[28px] flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(90deg, #6E9E6E 0%, #4A7A4A 100%)',
          }}
        >
          <Target className="w-5 h-5 text-[var(--color-text-primary)]" />
          <span className="text-base font-semibold text-[var(--color-text-primary)]">
            View Goal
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
