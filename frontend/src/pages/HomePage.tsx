import { motion } from 'framer-motion';
import { useState } from 'react';
import { MoodSelector, type MoodType } from '../components/mood';
import { useAppStore } from '../stores/useAppStore';
import { useAuth } from '../contexts/AuthContext';
import {
  Bell,
  LayoutGrid,
  Calendar,
  MessageCircle,
  User,
  Smile
} from 'lucide-react';

type TabType = 'home' | 'history' | 'chat' | 'profile';

export function HomePage() {
  const { startPositiveMoodMode } = useAppStore();
  const { user: authUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('home');

  // 使用 Firebase 用户名
  const displayName = authUser?.displayName?.split(' ')[0] || 'Friend';

  // 获取时间问候语
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleMoodSelect = (mood: MoodType) => {
    // All moods trigger the mood response page
    startPositiveMoodMode(mood);
  };

  const tabs = [
    { id: 'home' as TabType, icon: LayoutGrid, label: 'Home' },
    { id: 'history' as TabType, icon: Calendar, label: 'History' },
    { id: 'chat' as TabType, icon: MessageCircle, label: 'Chat' },
    { id: 'profile' as TabType, icon: User, label: 'Profile' },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-1"
        >
          <h1 className="font-serif text-[32px] font-light text-[var(--color-text-primary)]">
            {getGreeting()}
          </h1>
          <p className="text-[13px] text-[var(--color-text-secondary)]">
            Welcome back, {displayName}
          </p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <Bell className="w-5 h-5 text-[var(--color-text-primary)]" />
        </motion.button>
      </header>

      {/* Content Area */}
      <main className="flex-1 flex flex-col gap-8 px-7 pb-7 overflow-auto">
        {/* Mood Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <MoodSelector onSelect={handleMoodSelect} />
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-col gap-4"
        >
          {/* Stats Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--color-text-secondary)]">
              This Week
            </span>
            <button className="text-[13px] text-[var(--color-text-muted)]">
              View all
            </button>
          </div>

          {/* Stats Row */}
          <div className="flex gap-3">
            {/* Check-ins */}
            <div className="flex-1 bg-[var(--color-bg-secondary)] rounded-[20px] p-5 flex flex-col gap-3">
              <span className="font-serif text-[42px] font-light text-[var(--color-text-primary)] leading-[0.9]">
                12
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                Check-ins
              </span>
            </div>

            {/* Day Streak */}
            <div className="flex-1 bg-[var(--color-bg-secondary)] rounded-[20px] p-5 flex flex-col gap-3">
              <span className="font-serif text-[42px] font-light text-[var(--color-gold)] leading-[0.9]">
                5
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                Day Streak
              </span>
            </div>

            {/* Top Mood */}
            <div className="flex-1 bg-[var(--color-bg-secondary)] rounded-[20px] p-5 flex flex-col gap-3">
              <Smile className="w-9 h-9 text-[#6E9E6E]" />
              <span className="text-xs text-[var(--color-text-secondary)]">
                Top Mood
              </span>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Tab Bar */}
      <div
        className="px-[21px] pt-3 pb-7"
        style={{
          background: 'linear-gradient(to top, #1A1A1C 70%, transparent)',
        }}
      >
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-[34px] h-[62px] flex items-center justify-around px-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 flex flex-col items-center gap-1 py-2 px-4"
              >
                <Icon
                  className="w-[22px] h-[22px]"
                  style={{
                    color: isActive ? 'var(--color-gold)' : 'var(--color-text-secondary)'
                  }}
                />
                <span
                  className={`text-[10px] ${isActive ? 'font-medium' : 'font-normal'}`}
                  style={{
                    color: isActive ? 'var(--color-gold)' : 'var(--color-text-secondary)'
                  }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
