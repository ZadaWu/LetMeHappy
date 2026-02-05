import { motion } from 'framer-motion';
import {
  Plus,
  BookOpen,
  Dumbbell,
  PenLine,
  MoreVertical,
  Target,
  LayoutGrid,
  BarChart3,
  User,
} from 'lucide-react';

interface GoalManagementPageProps {
  onAddGoal: () => void;
  onGoalClick: (goalId: string) => void;
  onTabChange?: (tab: string) => void;
}

interface Goal {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  dueText: string;
  progressLabel: string;
  progressValue: string;
  progressPercent: number;
  progressColor: string;
}

const mockGoals: Goal[] = [
  {
    id: '1',
    name: 'Learn a New Language',
    icon: BookOpen,
    iconColor: '#6E9E6E',
    iconBg: '#6E9E6E20',
    dueText: 'Due in 45 days',
    progressLabel: 'Progress',
    progressValue: '65%',
    progressPercent: 65,
    progressColor: '#6E9E6E',
  },
  {
    id: '2',
    name: 'Exercise Daily',
    icon: Dumbbell,
    iconColor: '#C9A962',
    iconBg: '#C9A96220',
    dueText: 'Ongoing · 7 day streak',
    progressLabel: 'This Week',
    progressValue: '5/7 days',
    progressPercent: 71,
    progressColor: '#C9A962',
  },
  {
    id: '3',
    name: 'Journal Every Night',
    icon: PenLine,
    iconColor: '#7A9EBF',
    iconBg: '#7A9EBF20',
    dueText: 'Due in 30 days',
    progressLabel: 'Progress',
    progressValue: '40%',
    progressPercent: 40,
    progressColor: '#7A9EBF',
  },
];

const stats = [
  { value: '3', label: 'Active', color: '#6E9E6E', bg: '#6E9E6E20' },
  { value: '12', label: 'Completed', color: '#C9A962', bg: '#C9A96220' },
  { value: '7', label: 'Day Streak', color: '#B85454', bg: '#B8545420' },
];

export function GoalManagementPage({
  onAddGoal,
  onGoalClick,
}: GoalManagementPageProps) {
  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-[28px] font-semibold text-[var(--color-text-primary)]">
            My Goals
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Track your progress
          </p>
        </div>

        <button
          onClick={onAddGoal}
          className="w-11 h-11 rounded-full bg-[#6E9E6E] flex items-center justify-center"
        >
          <Plus className="w-[22px] h-[22px] text-[var(--color-bg-primary)]" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col px-7 gap-6 pb-4">
        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex gap-3"
        >
          {stats.map((stat, index) => (
            <div
              key={index}
              className="flex-1 rounded-2xl p-4 flex flex-col items-center gap-1"
              style={{ backgroundColor: stat.bg }}
            >
              <span
                className="font-serif text-[32px] font-semibold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Goal List */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-[var(--color-text-muted)]">
            Active Goals
          </h3>

          {mockGoals.map((goal, index) => {
            const Icon = goal.icon;
            return (
              <motion.button
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                onClick={() => onGoalClick(goal.id)}
                className="w-full bg-[#242426] rounded-2xl p-4 flex flex-col gap-3"
              >
                {/* Top Row */}
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-[20px] flex items-center justify-center"
                      style={{ backgroundColor: goal.iconBg }}
                    >
                      <div style={{ color: goal.iconColor }}>
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                    </div>
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="text-[15px] font-semibold text-[var(--color-text-primary)]">
                        {goal.name}
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)]">
                        {goal.dueText}
                      </span>
                    </div>
                  </div>
                  <MoreVertical className="w-5 h-5 text-[var(--color-text-muted)]" />
                </div>

                {/* Progress */}
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {goal.progressLabel}
                    </span>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: goal.progressColor }}
                    >
                      {goal.progressValue}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#3A3A3C] rounded-sm">
                    <div
                      className="h-full rounded-sm"
                      style={{
                        width: `${goal.progressPercent}%`,
                        backgroundColor: goal.progressColor,
                      }}
                    />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </main>

      {/* Tab Bar */}
      <div className="px-7 pb-7">
        <div className="bg-[#242426] rounded-[28px] h-14 flex items-center justify-between px-6">
          <div className="flex items-center gap-2 bg-[#6E9E6E] rounded-[20px] h-10 px-4">
            <Target className="w-[18px] h-[18px] text-[var(--color-text-primary)]" />
            <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
              Goals
            </span>
          </div>
          <LayoutGrid className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
          <BarChart3 className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
          <User className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
        </div>
      </div>
    </div>
  );
}
