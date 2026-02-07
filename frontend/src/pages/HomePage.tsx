import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { MoodSelector, type MoodType } from '../components/mood';
import { useAppStore } from '../stores/useAppStore';
import { useAuth } from '../contexts/AuthContext';
import { createBillingCheckout, getBillingStatus, getUserStats, trackMood } from '../services/api';
import {
  Bell,
  LayoutGrid,
  Calendar,
  MessageCircle,
  Target,
  LogOut,
  X,
  Smile,
  Sun,
  Zap,
  CloudRain,
  Flame,
  Frown,
  Gem,
} from 'lucide-react';

type TabType = 'home' | 'history' | 'chat' | 'goals';

export function HomePage() {
  const { startPositiveMoodMode, currentMood, setMood, goToAction } = useAppStore();
  const { user: authUser, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showProfileSheet, setShowProfileSheet] = useState(false);
  const [stats, setStats] = useState({
    checkIns: 0,
    dayStreak: 0,
    topMood: 'N/A',
  });
  const [billingPlan, setBillingPlan] = useState<'free' | 'premium_monthly' | 'premium_yearly'>('free');
  const [billingStatus, setBillingStatus] = useState<'active' | 'pending' | 'canceled' | 'expired'>('active');
  const [checkoutLoading, setCheckoutLoading] = useState<'monthly' | 'yearly' | null>(null);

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
    trackMood({ mood, intensity: 5 }).catch((err) => {
      console.warn('track mood failed:', err);
    });
    // All moods trigger the mood response page
    startPositiveMoodMode(mood);
  };

  const handleTabClick = async (tabId: TabType) => {
    setActiveTab(tabId);

    if (tabId === 'history') {
      goToAction('history');
      return;
    }

    if (tabId === 'chat') {
      if (!currentMood) {
        setMood('down', 5);
      }
      goToAction('first-aid');
      return;
    }

    if (tabId === 'goals') {
      goToAction('goal-management');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.warn('sign out failed:', err);
    } finally {
      setShowProfileSheet(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([getUserStats(), getBillingStatus()])
      .then(([res, billing]) => {
        if (!mounted) return;
        setStats({
          checkIns: res.check_ins,
          dayStreak: res.day_streak,
          topMood: res.top_mood || 'N/A',
        });
        setBillingPlan(billing.plan);
        setBillingStatus(billing.status);
      })
      .catch((err) => {
        console.warn('load home summary failed:', err);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const isPremiumActive =
    (billingPlan === 'premium_monthly' || billingPlan === 'premium_yearly') &&
    billingStatus === 'active';

  const handleUpgrade = async (cycle: 'monthly' | 'yearly') => {
    try {
      setCheckoutLoading(cycle);
      const payload = await createBillingCheckout(cycle);
      window.open(payload.checkout_url, '_blank', 'noopener,noreferrer');
      setBillingStatus('pending');
    } catch (err) {
      console.warn('open checkout failed:', err);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const tabs = [
    { id: 'home' as TabType, icon: LayoutGrid, label: 'Home' },
    { id: 'history' as TabType, icon: Calendar, label: 'History' },
    { id: 'chat' as TabType, icon: MessageCircle, label: 'Chat' },
    { id: 'goals' as TabType, icon: Target, label: 'Goals' },
  ];

  const topMoodMeta: Record<string, { icon: typeof Smile; color: string }> = {
    peaceful: { icon: Sun, color: '#87CEEB' },
    happy: { icon: Smile, color: '#C9A962' },
    excited: { icon: Zap, color: '#6E9E6E' },
    sad: { icon: CloudRain, color: '#7A9EBF' },
    angry: { icon: Flame, color: '#B85454' },
    down: { icon: Frown, color: '#8A8A8A' },
  };
  const topMood = (stats.topMood || '').toLowerCase();
  const TopMoodIcon = topMoodMeta[topMood]?.icon || Smile;
  const topMoodColor = topMoodMeta[topMood]?.color || '#6E9E6E';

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
          onClick={() => setShowProfileSheet(true)}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <Bell className="w-5 h-5 text-[var(--color-text-primary)]" />
        </motion.button>
      </header>

      {/* Content Area */}
      <main className="flex-1 flex flex-col gap-8 px-7 pb-7 overflow-auto">
        {!isPremiumActive && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className="rounded-2xl border border-[#4A3E2A] bg-[#2A241A] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#C9A96233] flex items-center justify-center">
                <Gem className="w-5 h-5 text-[#C9A962]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  Support LetMeHappy with Premium
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                  Go ad-free and unlock unlimited chats.
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  void handleUpgrade('monthly');
                }}
                disabled={checkoutLoading !== null}
                className="flex-1 h-10 rounded-xl text-sm font-semibold text-[var(--color-bg-primary)]"
                style={{ background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)' }}
              >
                {checkoutLoading === 'monthly' ? 'Opening...' : '$5.99/mo'}
              </button>
              <button
                onClick={() => {
                  void handleUpgrade('yearly');
                }}
                disabled={checkoutLoading !== null}
                className="flex-1 h-10 rounded-xl border border-[var(--color-border-light)] text-sm font-semibold text-[var(--color-text-primary)]"
              >
                {checkoutLoading === 'yearly' ? 'Opening...' : '$49.99/yr'}
              </button>
            </div>
          </motion.div>
        )}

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
                {stats.checkIns}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                Check-ins
              </span>
            </div>

            {/* Day Streak */}
            <div className="flex-1 bg-[var(--color-bg-secondary)] rounded-[20px] p-5 flex flex-col gap-3">
              <span className="font-serif text-[42px] font-light text-[var(--color-gold)] leading-[0.9]">
                {stats.dayStreak}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                Day Streak
              </span>
            </div>

            {/* Top Mood */}
            <div className="flex-1 bg-[var(--color-bg-secondary)] rounded-[20px] p-5 flex flex-col gap-3">
              <TopMoodIcon className="w-9 h-9" style={{ color: topMoodColor }} />
              <span className="text-xs text-[var(--color-text-secondary)]">
                {stats.topMood}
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
                onClick={() => {
                  void handleTabClick(tab.id);
                }}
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

      <AnimatePresence>
        {showProfileSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 px-6 flex items-end pb-8"
            onClick={() => setShowProfileSheet(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0.8 }}
              transition={{ duration: 0.2 }}
              className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Profile</h3>
                <button
                  onClick={() => setShowProfileSheet(false)}
                  className="w-8 h-8 rounded-lg bg-[var(--color-bg-primary)] flex items-center justify-center"
                >
                  <X className="w-4 h-4 text-[var(--color-text-secondary)]" />
                </button>
              </div>
              <div className="text-sm text-[var(--color-text-secondary)] mb-3">
                <p className="text-[var(--color-text-primary)] font-medium">{authUser?.displayName || 'User'}</p>
                <p>{authUser?.email || ''}</p>
              </div>
              {!isPremiumActive && (
                <div className="mb-3 rounded-xl border border-[#4A3E2A] bg-[#2A241A] p-3">
                  <p className="text-xs text-[var(--color-text-secondary)] mb-2">
                    Upgrade to support the app and unlock unlimited chat.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        void handleUpgrade('monthly');
                      }}
                      disabled={checkoutLoading !== null}
                      className="flex-1 h-9 rounded-lg text-xs font-semibold text-[var(--color-bg-primary)]"
                      style={{ background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)' }}
                    >
                      {checkoutLoading === 'monthly' ? 'Opening...' : '$5.99/mo'}
                    </button>
                    <button
                      onClick={() => {
                        void handleUpgrade('yearly');
                      }}
                      disabled={checkoutLoading !== null}
                      className="flex-1 h-9 rounded-lg border border-[var(--color-border-light)] text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      {checkoutLoading === 'yearly' ? 'Opening...' : '$49.99/yr'}
                    </button>
                  </div>
                </div>
              )}
              <button
                onClick={() => {
                  void handleSignOut();
                }}
                className="w-full h-11 rounded-xl bg-[#242426] border border-[var(--color-border-light)] flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4 text-[var(--color-text-primary)]" />
                <span className="text-sm font-medium text-[var(--color-text-primary)]">Sign out</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
