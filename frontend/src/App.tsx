import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PageTransition } from './components/animation';
import {
  HomePage,
  HistoryPage,
  FirstAidPage,
  LoginPage,
  MoodResponsePage,
  MeditationPage,
  SetGoalPage,
  CalmingMusicPage,
  ReleaseExercisePage,
  WarmHugPage,
  JournalPage,
  SessionCompletePage,
  MeditationCompletePage,
  JournalSavedPage,
  GoalManagementPage,
  GoalDetailPage,
  GoalReminderPage,
  CheckInSuccessPage,
  ReminderSavedPage,
} from './pages';
import { useAppStore } from './stores/useAppStore';
import { getJournalEntries, getMeditationStats, getUserStats, logMeditationSession, type JournalEntryResponse } from './services/api';

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function MainApp() {
  const { mode, currentMood, exitFirstAidMode, startFirstAidMode, goToAction, goBack } = useAppStore();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [selectedGoalName, setSelectedGoalName] = useState<string>('Goal');
  const [checkInData, setCheckInData] = useState({
    goalName: 'Goal',
    progressBefore: 0,
    progressAfter: 0,
    dayStreak: 0,
  });
  const [meditationData, setMeditationData] = useState({
    duration: '0:00',
    totalSessions: 0,
    totalTime: '0h 0m',
  });
  const [exerciseData, setExerciseData] = useState({
    type: 'breathing' as 'breathing' | 'exercise',
    duration: '0:00',
    cycles: 0,
    cyclesLabel: 'Breath Cycles',
    stressChange: '-0%',
  });
  const [journalSavedData, setJournalSavedData] = useState({
    wordCount: 0,
    totalEntries: 0,
    dayStreak: 0,
    moodBefore: 'down',
    moodAfter: 'peaceful',
  });
  const [reminderData, setReminderData] = useState({
    goalName: 'Goal',
    frequency: 'Daily',
    time: '09:00 AM',
    notifications: 'Push, Sound',
    nextReminderTime: 'Tomorrow at 09:00 AM',
  });

  const handleChat = () => {
    if (currentMood) {
      startFirstAidMode(currentMood);
    }
  };

  const renderContent = () => {
    switch (mode) {
      case 'history':
        return (
          <HistoryPage
            onBack={goBack}
            onOpenGoals={() => goToAction('goal-management')}
            onOpenGoalDetail={(goalId) => {
              setSelectedGoalId(goalId);
              goToAction('goal-detail');
            }}
          />
        );
      case 'first-aid':
        return <FirstAidPage />;
      case 'meditation':
        return (
          <MeditationPage
            onBack={goBack}
            onComplete={async (durationSeconds) => {
              try {
                await logMeditationSession(Math.max(durationSeconds, 1));
                const meditationStats = await getMeditationStats();
                setMeditationData({
                  duration: formatDuration(durationSeconds),
                  totalSessions: meditationStats.total_sessions,
                  totalTime: meditationStats.total_duration_formatted,
                });
              } catch (err) {
                console.warn('logMeditationSession failed:', err);
              }
              goToAction('meditation-complete');
            }}
          />
        );
      case 'meditation-complete':
        return (
          <MeditationCompletePage
            duration={meditationData.duration}
            totalSessions={meditationData.totalSessions}
            totalTime={meditationData.totalTime}
            onJournal={() => goToAction('journal')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'goal':
        return (
          <SetGoalPage
            onBack={goBack}
            onSave={(goalId) => {
              setSelectedGoalId(goalId);
              goToAction('goal-management');
            }}
          />
        );
      case 'goal-management':
        return (
          <GoalManagementPage
            onAddGoal={() => goToAction('goal')}
            onGoalClick={(goalId) => {
              setSelectedGoalId(goalId);
              goToAction('goal-detail');
            }}
            onTabChange={(tab) => {
              if (tab === 'home') {
                goToAction('idle');
                return;
              }
              if (tab === 'history') {
                goToAction('history');
                return;
              }
              if (tab === 'profile') {
                goToAction('idle');
              }
            }}
          />
        );
      case 'goal-detail':
        if (!selectedGoalId) {
          return <GoalManagementPage onAddGoal={() => goToAction('goal')} onGoalClick={(_goalId) => {}} />;
        }
        return (
          <GoalDetailPage
            goalId={selectedGoalId}
            onBack={goBack}
            onSettings={() => goToAction('goal-reminder')}
            onGoalLoaded={(goalName) => setSelectedGoalName(goalName)}
            onCheckIn={async ({ goalName, progressBefore, progressAfter }) => {
              setSelectedGoalName(goalName);
              let dayStreak = 0;
              try {
                const stats = await getUserStats();
                dayStreak = stats.day_streak;
              } catch (err) {
                console.warn('getUserStats after check-in failed:', err);
              }
              setCheckInData({ goalName, progressBefore, progressAfter, dayStreak });
              goToAction('goal-checkin-success');
            }}
            onShare={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'Goal Progress',
                  text: `I am making progress on ${selectedGoalName}!`,
                }).catch(() => {});
              }
            }}
          />
        );
      case 'goal-reminder':
        if (!selectedGoalId) {
          return <GoalManagementPage onAddGoal={() => goToAction('goal')} onGoalClick={(_goalId) => {}} />;
        }
        return (
          <GoalReminderPage
            goalId={selectedGoalId}
            goalName={selectedGoalName}
            onBack={goBack}
            onSave={(payload) => {
              setReminderData(payload);
              goToAction('reminder-saved');
            }}
          />
        );
      case 'goal-checkin-success':
        return (
          <CheckInSuccessPage
            goalName={checkInData.goalName}
            progressBefore={checkInData.progressBefore}
            progressAfter={checkInData.progressAfter}
            dayStreak={checkInData.dayStreak}
            onLogProgress={() => goToAction('journal')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'reminder-saved':
        return (
          <ReminderSavedPage
            goalName={reminderData.goalName}
            frequency={reminderData.frequency}
            time={reminderData.time}
            notifications={reminderData.notifications}
            nextReminderTime={reminderData.nextReminderTime}
            onViewGoal={() => goToAction('goal-detail')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'music':
        return <CalmingMusicPage onBack={goBack} />;
      case 'exercise':
        return (
          <ReleaseExercisePage
            onBack={goBack}
            onComplete={(payload) => {
              setExerciseData(payload);
              goToAction('exercise-complete');
            }}
            onJournal={() => goToAction('journal')}
          />
        );
      case 'exercise-complete':
        return (
          <SessionCompletePage
            type={exerciseData.type}
            duration={exerciseData.duration}
            cycles={exerciseData.cycles}
            cyclesLabel={exerciseData.cyclesLabel}
            stressChange={exerciseData.stressChange}
            onChat={handleChat}
            onJournal={() => goToAction('journal')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'hug':
        return (
          <WarmHugPage
            onBack={goBack}
            onMusic={() => goToAction('music')}
            onChat={handleChat}
            onJournal={() => goToAction('journal')}
          />
        );
      case 'journal':
        return (
          <JournalPage
            onBack={goBack}
            onSave={async (entry: JournalEntryResponse, moodBefore) => {
              try {
                const [entries, stats] = await Promise.all([getJournalEntries(200), getUserStats()]);
                setJournalSavedData({
                  wordCount: entry.word_count,
                  totalEntries: entries.length,
                  dayStreak: stats.day_streak,
                  moodBefore,
                  moodAfter: entry.mood || moodBefore,
                });
              } catch (err) {
                console.warn('load journal saved stats failed:', err);
                setJournalSavedData({
                  wordCount: entry.word_count,
                  totalEntries: 1,
                  dayStreak: 0,
                  moodBefore,
                  moodAfter: entry.mood || moodBefore,
                });
              }
              goToAction('journal-saved');
            }}
            mood={currentMood || undefined}
          />
        );
      case 'journal-saved':
        return (
          <JournalSavedPage
            wordCount={journalSavedData.wordCount}
            totalEntries={journalSavedData.totalEntries}
            dayStreak={journalSavedData.dayStreak}
            moodBefore={journalSavedData.moodBefore}
            moodAfter={journalSavedData.moodAfter}
            onViewAll={() => goToAction('journal')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'mood-check':
        // Show mood response page for selected mood
        if (currentMood) {
          return (
            <MoodResponsePage
              mood={currentMood}
              onBack={exitFirstAidMode}
              onChat={handleChat}
              onAction={goToAction}
            />
          );
        }
        return <HomePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={mode} pageKey={mode} variant="mood">
        {renderContent()}
      </PageTransition>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainApp />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
