import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PageTransition } from './components/animation';
import {
  HomePage,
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

function MainApp() {
  const { mode, currentMood, exitFirstAidMode, startFirstAidMode, goToAction, goBack } = useAppStore();

  const handleChat = () => {
    if (currentMood) {
      startFirstAidMode(currentMood);
    }
  };

  const renderContent = () => {
    switch (mode) {
      case 'first-aid':
        return <FirstAidPage />;
      case 'meditation':
        return <MeditationPage onBack={goBack} />;
      case 'meditation-complete':
        return (
          <MeditationCompletePage
            duration="10:00"
            totalSessions={15}
            totalTime="3h"
            onJournal={() => goToAction('journal')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'goal':
        return <SetGoalPage onBack={goBack} />;
      case 'goal-management':
        return (
          <GoalManagementPage
            onAddGoal={() => goToAction('goal')}
            onGoalClick={() => goToAction('goal-detail')}
          />
        );
      case 'goal-detail':
        return (
          <GoalDetailPage
            onBack={goBack}
            onSettings={() => goToAction('goal-reminder')}
            onCheckIn={() => goToAction('goal-checkin-success')}
            onShare={() => console.log('Share')}
          />
        );
      case 'goal-reminder':
        return (
          <GoalReminderPage
            onBack={goBack}
            onSave={() => goToAction('reminder-saved')}
          />
        );
      case 'goal-checkin-success':
        return (
          <CheckInSuccessPage
            goalName="Learn a New Language"
            progressBefore={60}
            progressAfter={65}
            dayStreak={8}
            onLogProgress={() => goToAction('journal')}
            onHome={() => goToAction('idle')}
          />
        );
      case 'reminder-saved':
        return (
          <ReminderSavedPage
            goalName="Learn a New Language"
            frequency="Daily"
            time="09:00 AM"
            notifications="Push, Sound"
            nextReminderTime="Tomorrow at 09:00 AM"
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
            onJournal={() => goToAction('journal')}
          />
        );
      case 'exercise-complete':
        return (
          <SessionCompletePage
            type="breathing"
            duration="5:00"
            cycles={12}
            stressChange="-15%"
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
        return <JournalPage onBack={goBack} mood={currentMood || undefined} />;
      case 'journal-saved':
        return (
          <JournalSavedPage
            wordCount={128}
            totalEntries={23}
            dayStreak={7}
            moodBefore="down"
            moodAfter="peaceful"
            onViewAll={() => console.log('View all entries')}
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
