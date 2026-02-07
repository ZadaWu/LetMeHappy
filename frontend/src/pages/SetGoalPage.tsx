import { useRef, useState } from 'react';
import { ArrowLeft, Target, Calendar, Check } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { createGoal } from '../services/api';

interface SetGoalPageProps {
  onBack: () => void;
  onSave: (goalId: string) => void;
}

type ReminderOption = 'daily' | 'weekly' | 'none';

export function SetGoalPage({ onBack, onSave }: SetGoalPageProps) {
  const [goal, setGoal] = useState('');
  const [deadline, setDeadline] = useState('');
  const [reminder, setReminder] = useState<ReminderOption>('daily');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const deadlinePickerRef = useRef<HTMLInputElement | null>(null);

  const selectedDate = deadline ? new Date(`${deadline}T00:00:00`) : undefined;
  const deadlineDisplay = deadline
    ? new Date(`${deadline}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const openDatePicker = () => {
    setShowCalendar(true);
  };

  const handleSelectDate = (date: Date | undefined) => {
    if (!date) {
      setDeadline('');
      return;
    }
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    setDeadline(`${y}-${m}-${d}`);
    setShowCalendar(false);
  };

  const handleSave = async () => {
    if (!goal.trim()) {
      setError('Goal title is required.');
      return;
    }

    const deadlineIso = deadline
      ? new Date(`${deadline}T00:00:00`).toISOString()
      : undefined;

    setSaving(true);
    setError(null);
    try {
      const created = await createGoal({
        title: goal.trim(),
        deadline: deadlineIso,
        reminder_frequency: reminder,
      });
      onSave(created.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save goal';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Set a Goal
        </h1>

        <div className="w-11 h-11" />
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col px-7 py-5 gap-8">
        {/* Hero Area */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #6E9E6E 0%, #4A7A4A 100%)',
            }}
          >
            <Target className="w-9 h-9 text-[var(--color-bg-primary)]" />
          </div>
          <h2 className="font-serif text-[26px] font-light text-[var(--color-text-primary)] text-center">
            Channel Your Energy
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] text-center">
            Set a meaningful goal to focus your excitement
          </p>
        </div>

        {/* Form Area */}
        <div className="flex flex-col gap-5">
          {/* Goal Input */}
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-medium text-[var(--color-text-primary)]">
              What's your goal?
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Complete my creative project"
              className="h-[52px] px-[18px] rounded-2xl bg-[#242426] border border-[var(--color-border-light)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[#6E9E6E]"
            />
          </div>

          {/* Deadline Input */}
          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-medium text-[var(--color-text-primary)]">
              When do you want to achieve it?
            </label>
            <div className="relative">
              <input
                ref={deadlinePickerRef}
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="sr-only"
              />
              <input
                type="text"
                value={deadlineDisplay}
                placeholder="This weekend"
                readOnly
                className="w-full h-[52px] px-[18px] pr-12 rounded-2xl bg-[#242426] border border-[var(--color-border-light)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[#6E9E6E]"
                onClick={openDatePicker}
              />
              <button
                type="button"
                onClick={openDatePicker}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center"
              >
                <Calendar className="w-5 h-5 text-[var(--color-text-muted)]" />
              </button>
            </div>
            {showCalendar && (
              <div className="mt-3 rounded-2xl bg-[#242426] border border-[var(--color-border-light)] p-3">
                <DayPicker
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleSelectDate}
                  disabled={{ before: new Date() }}
                  showOutsideDays
                  className="w-full"
                  classNames={{
                    month: 'w-full',
                    month_caption: 'flex justify-center pb-3',
                    caption_label: 'text-sm font-semibold text-[var(--color-text-primary)]',
                    nav: 'flex items-center gap-1',
                    button_previous: 'w-8 h-8 rounded-lg text-[var(--color-text-primary)] hover:bg-[#303033]',
                    button_next: 'w-8 h-8 rounded-lg text-[var(--color-text-primary)] hover:bg-[#303033]',
                    weekdays: 'grid grid-cols-7 mb-1',
                    weekday: 'text-center text-xs text-[var(--color-text-muted)]',
                    week: 'grid grid-cols-7',
                    day: 'h-10 w-10 mx-auto rounded-xl text-sm text-[var(--color-text-primary)] hover:bg-[#303033]',
                    selected: 'bg-[#6E9E6E] text-white hover:bg-[#6E9E6E]',
                    today: 'border border-[#6E9E6E]',
                    outside: 'text-[var(--color-text-muted)] opacity-40',
                    disabled: 'text-[var(--color-text-muted)] opacity-30 cursor-not-allowed',
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Reminder Options */}
        <div className="flex flex-col gap-3">
          <label className="text-[13px] font-medium text-[var(--color-text-primary)]">
            Remind me
          </label>
          <div className="flex gap-2.5">
            {(['daily', 'weekly', 'none'] as ReminderOption[]).map((option) => (
              <button
                key={option}
                onClick={() => setReminder(option)}
                className={`px-4 py-2.5 rounded-[20px] text-[13px] transition-colors ${
                  reminder === option
                    ? 'border-[1.5px] border-[#6E9E6E] text-[#6E9E6E] font-medium bg-[#242426]'
                    : 'border border-[var(--color-border-light)] text-[var(--color-text-primary)] bg-[#242426]'
                }`}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Save Button */}
        {error && <p className="text-xs text-[#B85454]">{error}</p>}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-[52px] rounded-[26px] flex items-center justify-center gap-2.5"
          style={{
            background: 'linear-gradient(135deg, #6E9E6E 0%, #4A7A4A 100%)',
          }}
        >
          <Check className="w-[18px] h-[18px] text-[var(--color-bg-primary)]" />
          <span className="text-sm font-medium text-[var(--color-bg-primary)]">
            {saving ? 'Saving...' : 'Save Goal'}
          </span>
        </button>
      </main>
    </div>
  );
}
