import { create } from 'zustand';
import type { MoodType } from '../components/mood';

// =====================================================
// Types
// =====================================================

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  sentimentLabel?: string;
}

export interface UserSession {
  uid: string | null;
  nickname: string;
  isAuthenticated: boolean;
}

export type AppMode =
  | 'idle'
  | 'history'
  | 'mood-check'
  | 'first-aid'
  | 'chat'
  | 'meditation'
  | 'meditation-complete'
  | 'goal'
  | 'goal-management'
  | 'goal-detail'
  | 'goal-reminder'
  | 'goal-checkin-success'
  | 'reminder-saved'
  | 'music'
  | 'exercise'
  | 'exercise-complete'
  | 'hug'
  | 'journal'
  | 'journal-saved';

// =====================================================
// Store Interface
// =====================================================

interface AppState {
  // User Session
  user: UserSession;
  setUser: (user: Partial<UserSession>) => void;

  // Current Mood
  currentMood: MoodType | null;
  moodIntensity: number; // 0-10
  setMood: (mood: MoodType, intensity?: number) => void;
  clearMood: () => void;

  // App Mode
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // Chat Messages
  messages: Message[];
  isTyping: boolean;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  setTyping: (isTyping: boolean) => void;
  clearMessages: () => void;

  // UI State
  isSidebarOpen: boolean;
  toggleSidebar: () => void;

  // Actions
  startFirstAidMode: (mood: MoodType) => void;
  startPositiveMoodMode: (mood: MoodType) => void;
  exitFirstAidMode: () => void;
  goToAction: (action: AppMode) => void;
  goBack: () => void;
}

// =====================================================
// Store Implementation
// =====================================================

export const useAppStore = create<AppState>((set, get) => ({
  // Initial User Session
  user: {
    uid: null,
    nickname: '朋友',
    isAuthenticated: false,
  },
  setUser: (userData) =>
    set((state) => ({
      user: { ...state.user, ...userData },
    })),

  // Initial Mood State
  currentMood: null,
  moodIntensity: 5,
  setMood: (mood, intensity = 5) =>
    set({ currentMood: mood, moodIntensity: intensity }),
  clearMood: () => set({ currentMood: null, moodIntensity: 5 }),

  // Initial App Mode
  mode: 'idle',
  setMode: (mode) => set({ mode }),

  // Chat State
  messages: [],
  isTyping: false,
  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        },
      ],
    })),
  setTyping: (isTyping) => set({ isTyping }),
  clearMessages: () => set({ messages: [] }),

  // UI State
  isSidebarOpen: false,
  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  // Complex Actions
  startFirstAidMode: (mood) => {
    const state = get();
    state.setMood(mood);
    state.setMode('first-aid');
    state.clearMessages();

    // Add system welcome message
    state.addMessage({
      role: 'system',
      content: '正在进入情绪急救模式...',
    });

    // Add AI greeting after a delay (simulated)
    setTimeout(() => {
      state.addMessage({
        role: 'assistant',
        content: '不开心也没关系，我在呢。想聊聊发生了什么吗？',
      });
    }, 1500);
  },

  startPositiveMoodMode: (mood) => {
    const state = get();
    state.setMood(mood);
    state.setMode('mood-check');
  },

  exitFirstAidMode: () => {
    set({
      mode: 'idle',
      currentMood: null,
      moodIntensity: 5,
    });
  },

  goToAction: (action) => {
    set({ mode: action });
  },

  goBack: () => {
    const state = get();
    // Handle navigation based on current mode
    const actionPages = ['history', 'meditation', 'goal', 'music', 'exercise', 'hug', 'journal'];
    const completePages = ['meditation-complete', 'exercise-complete', 'journal-saved', 'goal-checkin-success', 'reminder-saved'];
    const goalPages = ['goal-detail', 'goal-reminder'];

    if (actionPages.includes(state.mode)) {
      set({ mode: 'mood-check' });
    } else if (completePages.includes(state.mode)) {
      set({ mode: 'idle', currentMood: null, moodIntensity: 5 });
    } else if (goalPages.includes(state.mode)) {
      set({ mode: 'goal-management' });
    } else if (state.mode === 'goal-management') {
      set({ mode: 'idle', currentMood: null, moodIntensity: 5 });
    } else {
      set({ mode: 'idle', currentMood: null, moodIntensity: 5 });
    }
  },
}));
