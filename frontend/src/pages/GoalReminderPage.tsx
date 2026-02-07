import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  Target,
  AlarmClock,
  ChevronDown,
  Bell,
  Mail,
  Vibrate,
} from 'lucide-react';
import { createReminder } from '../services/api';

interface GoalReminderPageProps {
  goalId: string;
  goalName?: string;
  goalDeadline?: string;
  onBack: () => void;
  onSave: (payload: {
    goalName: string;
    frequency: string;
    time: string;
    notifications: string;
    nextReminderTime: string;
  }) => void;
}

type FrequencyOption = 'daily' | 'weekly' | 'custom';

interface NotificationSetting {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  enabled: boolean;
}

function to12Hour(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${String(hour).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function GoalReminderPage({
  goalId,
  goalName = 'Goal',
  goalDeadline,
  onBack,
  onSave,
}: GoalReminderPageProps) {
  const [frequency, setFrequency] = useState<FrequencyOption>('daily');
  const [reminderTime] = useState('09:00');
  const [notifications, setNotifications] = useState<NotificationSetting[]>([
    { id: 'push', icon: Bell, label: 'Push Notification', enabled: true },
    { id: 'email', icon: Mail, label: 'Email Reminder', enabled: false },
    { id: 'sound', icon: Vibrate, label: 'Sound Alert', enabled: true },
  ]);
  const [saving, setSaving] = useState(false);

  const toggleNotification = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n))
    );
  };

  const frequencyOptions: { value: FrequencyOption; label: string }[] = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'custom', label: 'Custom' },
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      const reminder = await createReminder({
        goal_id: goalId,
        frequency,
        time: reminderTime,
        push_notification: notifications.find((n) => n.id === 'push')?.enabled ?? true,
        email_reminder: notifications.find((n) => n.id === 'email')?.enabled ?? false,
        sound_alert: notifications.find((n) => n.id === 'sound')?.enabled ?? true,
      });

      const enabledTypes = [] as string[];
      if (reminder.push_notification) enabledTypes.push('Push');
      if (reminder.email_reminder) enabledTypes.push('Email');
      if (reminder.sound_alert) enabledTypes.push('Sound');

      onSave({
        goalName,
        frequency: frequency.charAt(0).toUpperCase() + frequency.slice(1),
        time: to12Hour(reminder.time),
        notifications: enabledTypes.join(', ') || 'None',
        nextReminderTime: `${frequency === 'daily' ? 'Tomorrow' : 'Next cycle'} at ${to12Hour(reminder.time)}`,
      });
    } catch (err) {
      console.warn('save reminder failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      <header className="flex items-center gap-4 pt-[60px] pb-4 px-7">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-[20px] bg-[#242426] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <div className="flex-1 flex flex-col">
          <h1 className="font-serif text-xl font-semibold text-[var(--color-text-primary)]">
            Set Reminder
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">Stay on Track</p>
        </div>

        <div className="w-10 h-10" />
      </header>

      <main className="flex-1 flex flex-col px-7 gap-6 pb-7">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#242426] rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-3xl bg-[#6E9E6E20] flex items-center justify-center">
            <Target className="w-6 h-6 text-[#6E9E6E]" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-base font-semibold text-[var(--color-text-primary)]">
              {goalName}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {goalDeadline ? `Due: ${goalDeadline}` : 'No deadline'}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex flex-col gap-3"
        >
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
            Reminder Frequency
          </h3>
          <div className="flex gap-2">
            {frequencyOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFrequency(option.value)}
                className={`flex-1 h-11 rounded-xl flex items-center justify-center text-sm font-medium transition-colors ${
                  frequency === option.value
                    ? 'bg-[#6E9E6E] text-[var(--color-text-primary)]'
                    : 'bg-[#242426] border border-[var(--color-border-light)] text-[var(--color-text-primary)]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex flex-col gap-3"
        >
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
            Reminder Time
          </h3>
          <button className="bg-[#242426] rounded-2xl h-14 px-5 flex items-center justify-between">
            <AlarmClock className="w-5 h-5 text-[var(--color-text-muted)]" />
            <span className="font-serif text-2xl font-semibold text-[var(--color-text-primary)]">
              {to12Hour(reminderTime)}
            </span>
            <ChevronDown className="w-5 h-5 text-[var(--color-text-muted)]" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="flex flex-col gap-3"
        >
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
            Notification Settings
          </h3>

          {notifications.map((notification) => {
            const Icon = notification.icon;
            return (
              <div
                key={notification.id}
                className="bg-[#242426] rounded-2xl h-14 px-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-[var(--color-text-muted)]" />
                  <span className="text-[15px] text-[var(--color-text-primary)]">
                    {notification.label}
                  </span>
                </div>

                <button
                  onClick={() => toggleNotification(notification.id)}
                  className={`w-[50px] h-7 rounded-full flex items-center px-[3px] transition-colors ${
                    notification.enabled
                      ? 'bg-[#6E9E6E] justify-end'
                      : 'bg-[#3A3A3C] justify-start'
                  }`}
                >
                  <div
                    className={`w-[22px] h-[22px] rounded-full ${
                      notification.enabled
                        ? 'bg-[var(--color-text-primary)]'
                        : 'bg-[var(--color-text-muted)]'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </motion.div>

        <div className="flex-1" />

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          onClick={handleSave}
          disabled={saving}
          className="w-full h-14 rounded-[28px] flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(90deg, #6E9E6E 0%, #4A7A4A 100%)',
          }}
        >
          <Bell className="w-5 h-5 text-[var(--color-text-primary)]" />
          <span className="text-base font-semibold text-[var(--color-text-primary)]">
            {saving ? 'Saving...' : 'Save Reminder'}
          </span>
        </motion.button>
      </main>
    </div>
  );
}
