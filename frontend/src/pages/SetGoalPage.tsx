import { useState } from 'react';
import { ArrowLeft, Target, Calendar, Check } from 'lucide-react';

interface SetGoalPageProps {
  onBack: () => void;
}

type ReminderOption = 'daily' | 'weekly' | 'none';

export function SetGoalPage({ onBack }: SetGoalPageProps) {
  const [goal, setGoal] = useState('');
  const [deadline, setDeadline] = useState('');
  const [reminder, setReminder] = useState<ReminderOption>('daily');

  const handleSave = () => {
    console.log('Saving goal:', { goal, deadline, reminder });
    onBack();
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
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="This weekend"
                className="w-full h-[52px] px-[18px] pr-12 rounded-2xl bg-[#242426] border border-[var(--color-border-light)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[#6E9E6E]"
              />
              <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
            </div>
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
        <button
          onClick={handleSave}
          className="w-full h-[52px] rounded-[26px] flex items-center justify-center gap-2.5"
          style={{
            background: 'linear-gradient(135deg, #6E9E6E 0%, #4A7A4A 100%)',
          }}
        >
          <Check className="w-[18px] h-[18px] text-[var(--color-bg-primary)]" />
          <span className="text-sm font-medium text-[var(--color-bg-primary)]">
            Save Goal
          </span>
        </button>
      </main>
    </div>
  );
}
