import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Goal, UserStatsResponse } from '../services/api';

interface GoalStatsCard {
  value: string;
  label: 'Active' | 'Completed' | 'Day Streak';
  color: string;
  bg: string;
}

interface GoalCacheState {
  userId: string | null;
  goals: Goal[];
  stats: GoalStatsCard[];
  updatedAt: number | null;
  setCache: (payload: { userId: string; goals?: Goal[]; stats?: GoalStatsCard[] }) => void;
  clearCache: () => void;
}

export const defaultGoalStats: GoalStatsCard[] = [
  { value: '0', label: 'Active', color: '#6E9E6E', bg: '#6E9E6E20' },
  { value: '0', label: 'Completed', color: '#C9A962', bg: '#C9A96220' },
  { value: '0', label: 'Day Streak', color: '#B85454', bg: '#B8545420' },
];

export function mapUserStatsToCards(stats: UserStatsResponse): GoalStatsCard[] {
  return [
    { value: String(stats.active_goals), label: 'Active', color: '#6E9E6E', bg: '#6E9E6E20' },
    { value: String(stats.completed_goals), label: 'Completed', color: '#C9A962', bg: '#C9A96220' },
    { value: String(stats.day_streak), label: 'Day Streak', color: '#B85454', bg: '#B8545420' },
  ];
}

export const useGoalCacheStore = create<GoalCacheState>()(
  persist(
    (set) => ({
      userId: null,
      goals: [],
      stats: defaultGoalStats,
      updatedAt: null,
      setCache: ({ userId, goals, stats }) =>
        set((state) => ({
          userId,
          goals: goals ?? state.goals,
          stats: stats ?? state.stats,
          updatedAt: Date.now(),
        })),
      clearCache: () =>
        set({
          userId: null,
          goals: [],
          stats: defaultGoalStats,
          updatedAt: null,
        }),
    }),
    {
      name: 'goal-management-cache-v1',
      partialize: (state) => ({
        userId: state.userId,
        goals: state.goals,
        stats: state.stats,
        updatedAt: state.updatedAt,
      }),
    }
  )
);

