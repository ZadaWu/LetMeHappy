import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Settings, Calendar, Check, Bell, Share2 } from 'lucide-react';
import { checkInGoal, getGoal, getMilestones, type Goal, type Milestone } from '../services/api';

interface GoalDetailPageProps {
  goalId: string;
  onBack: () => void;
  onSettings: () => void;
  onGoalLoaded?: (goalName: string) => void;
  onCheckIn: (payload: { goalName: string; progressBefore: number; progressAfter: number }) => void;
  onShare: () => void;
}

export function GoalDetailPage({
  goalId,
  onBack,
  onSettings,
  onGoalLoaded,
  onCheckIn,
  onShare,
}: GoalDetailPageProps) {
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([getGoal(goalId), getMilestones(goalId)])
      .then(([goalRes, milestonesRes]) => {
        if (!mounted) return;
        setGoal(goalRes);
        onGoalLoaded?.(goalRes.title);
        setMilestones(milestonesRes);
      })
      .catch((err) => {
        console.warn('load goal detail failed:', err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [goalId, onGoalLoaded]);

  const handleCheckIn = async () => {
    if (!goal) return;
    setCheckingIn(true);
    try {
      const res = await checkInGoal(goal.id);
      onCheckIn({
        goalName: res.goal.title,
        progressBefore: res.progress_before,
        progressAfter: res.progress_after,
      });
    } catch (err) {
      console.warn('goal check-in failed:', err);
    } finally {
      setCheckingIn(false);
    }
  };

  const progress = goal?.progress ?? 0;
  const goalTitle = goal?.title ?? 'Goal';
  const dueDate = goal?.deadline
    ? new Date(goal.deadline).toLocaleDateString()
    : 'No deadline';

  const displayMilestones = milestones.length
    ? milestones
    : [{ id: 'placeholder', title: 'No milestones yet', completed: false, in_progress: false, created_at: '' }];

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-[20px] bg-[#242426] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Goal Details
        </h1>

        <button
          onClick={onSettings}
          className="w-10 h-10 rounded-[20px] bg-[#242426] flex items-center justify-center"
        >
          <Settings className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>
      </header>

      <main className="flex-1 flex flex-col px-7 gap-6 pb-7">
        {loading && <p className="text-xs text-[var(--color-text-muted)]">Loading goal...</p>}

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative w-40 h-40">
            <svg className="w-full h-full -rotate-90">
              <circle cx="80" cy="80" r="72" fill="none" stroke="#3A3A3C" strokeWidth="8" />
              <circle
                cx="80"
                cy="80"
                r="72"
                fill="none"
                stroke="#6E9E6E"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(progress / 100) * 452} 452`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <span className="font-serif text-5xl font-semibold text-[#6E9E6E]">{progress}%</span>
              <span className="text-sm text-[var(--color-text-muted)]">Complete</span>
            </div>
          </div>

          <h2 className="font-serif text-2xl font-semibold text-[var(--color-text-primary)]">{goalTitle}</h2>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--color-text-muted)]" />
            <span className="text-[13px] text-[var(--color-text-muted)]">Due: {dueDate}</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col gap-3"
        >
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">Milestones</h3>

          {displayMilestones.map((milestone) => (
            <div key={milestone.id} className="bg-[#242426] rounded-xl p-3.5 flex items-center gap-3">
              {milestone.completed ? (
                <div className="w-6 h-6 rounded-xl bg-[#6E9E6E] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-[var(--color-text-primary)]" />
                </div>
              ) : (
                <div
                  className="w-6 h-6 rounded-xl border-2"
                  style={{ borderColor: milestone.in_progress ? '#C9A962' : '#3A3A3C' }}
                />
              )}
              <span className="text-sm flex-1 text-[var(--color-text-primary)]">{milestone.title}</span>
              {milestone.in_progress && (
                <div className="bg-[#C9A96220] rounded-lg px-2 py-1">
                  <span className="text-[10px] font-medium text-[#C9A962]">In Progress</span>
                </div>
              )}
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-[#242426] rounded-2xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[20px] bg-[#6E9E6E] flex items-center justify-center">
              <Bell className="w-[18px] h-[18px] text-[#C9A962]" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-[var(--color-text-primary)]">Reminder Enabled</span>
              <span className="text-xs text-[var(--color-text-muted)]">Manage in reminder settings</span>
            </div>
          </div>

          <button
            onClick={() => setReminderEnabled(!reminderEnabled)}
            className={`w-[50px] h-7 rounded-full flex items-center px-[3px] transition-colors ${
              reminderEnabled ? 'bg-[#6E9E6E] justify-end' : 'bg-[#3A3A3C] justify-start'
            }`}
          >
            <div
              className={`w-[22px] h-[22px] rounded-full ${
                reminderEnabled ? 'bg-[var(--color-text-primary)]' : 'bg-[var(--color-text-muted)]'
              }`}
            />
          </button>
        </motion.div>

        <div className="flex-1" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex gap-3"
        >
          <button
            onClick={handleCheckIn}
            disabled={checkingIn || !goal}
            className="flex-1 h-14 rounded-[28px] flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(90deg, #6E9E6E 0%, #4A7A4A 100%)' }}
          >
            <Check className="w-5 h-5 text-[var(--color-text-primary)]" />
            <span className="text-base font-semibold text-[var(--color-text-primary)]">
              {checkingIn ? 'Checking In...' : 'Check In'}
            </span>
          </button>

          <button
            onClick={onShare}
            className="w-14 h-14 rounded-[28px] bg-[#242426] border border-[var(--color-border-light)] flex items-center justify-center"
          >
            <Share2 className="w-5 h-5 text-[var(--color-text-primary)]" />
          </button>
        </motion.div>
      </main>
    </div>
  );
}
