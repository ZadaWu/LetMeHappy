# Let Me Happy - Frontend Features Documentation

## Overview

Let Me Happy is an emotional wellness application designed to help users track their moods, practice mindfulness, set personal goals, and maintain a mood journal. The app features a luxurious dark theme with gold accents.

---

## Design System

### Color Palette
- **Background Primary**: `#1A1A1C` (Dark)
- **Background Secondary**: `#242426`
- **Gold Accent**: `#C9A962`
- **Green (Positive)**: `#6E9E6E`
- **Blue (Calm)**: `#87CEEB` / `#7A9EBF`
- **Red (Angry)**: `#B85454`
- **Gray (Down)**: `#8A8A8A`

### Typography
- **Headings**: Cormorant Garamond (Serif)
- **Body**: Inter (Sans-serif)

### Icons
- Lucide React icons throughout the application

---

## User Flow

```
                    ┌─────────────┐
                    │  Login Page │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │  Home Page  │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Positive │ │ Negative │ │   Tab    │
        │   Mood   │ │   Mood   │ │   Bar    │
        └────┬─────┘ └────┬─────┘ └────┬─────┘
             │            │            │
             ▼            ▼            ▼
      ┌────────────┐ ┌────────────┐ ┌────────────┐
      │   Mood     │ │  First Aid │ │   Goals    │
      │  Response  │ │   (Luna)   │ │ Management │
      └────┬───────┘ └────────────┘ └────────────┘
           │
           ▼
    ┌──────────────────────────────────┐
    │         Action Pages             │
    │  ┌───────────┬───────────┐       │
    │  │Meditation │   Music   │       │
    │  │   Goal    │  Exercise │       │
    │  │   Hug     │  Journal  │       │
    │  └───────────┴───────────┘       │
    └──────────────────────────────────┘
```

---

## Page Details

### 1. Login Page (`LoginPage.tsx`)

**Purpose**: User authentication

**Features**:
- Email/Password login
- Google OAuth login
- Firebase Authentication integration
- Dark luxury themed UI

**Navigation**:
- Success → Home Page

---

### 2. Home Page (`HomePage.tsx`)

**Purpose**: Main dashboard and mood check-in entry point

**Features**:
- Time-based greeting (Good Morning/Afternoon/Evening)
- User name display from Firebase
- Notification bell button
- **Mood Selector** (6 moods in 2x3 grid)
- Weekly stats section:
  - Check-ins count
  - Day Streak
  - Top Mood icon
- Bottom Tab Bar (Home, History, Chat, Profile)

**Mood Types**:
| Mood | Icon | Color | Category |
|------|------|-------|----------|
| Peaceful | Sun | #87CEEB | Positive |
| Happy | Smile | #C9A962 | Positive |
| Excited | Zap | #6E9E6E | Positive |
| Sad | CloudRain | #7A9EBF | Negative |
| Angry | Flame | #B85454 | Negative |
| Down | Frown | #8A8A8A | Negative |

**Navigation**:
- Select any mood → Mood Response Page

---

### 3. Mood Response Page (`MoodResponsePage.tsx`)

**Purpose**: Acknowledge user's mood and suggest appropriate actions

**Features**:
- Dynamic content based on selected mood
- Animated mood icon with glow effect
- Encouraging message
- Primary action button (mood-specific)
- Secondary action button (mood-specific)
- Return Home link

**Mood-Specific Actions**:

| Mood | Primary Action | Secondary Action |
|------|---------------|------------------|
| Peaceful | Start Meditation | Write in Journal |
| Happy | Share This Moment | Write in Journal |
| Excited | Set a Goal | Share This Energy |
| Sad | Talk to Luna | Listen to Calming Music |
| Angry | Release Exercise | Talk to Luna |
| Down | Get a Warm Hug | Talk to Luna |

**Navigation**:
- Primary/Secondary Actions → Respective Action Pages
- Talk to Luna → First Aid Page (Chat)
- Return Home → Home Page

---

### 4. First Aid Page (`FirstAidPage.tsx`)

**Purpose**: AI-powered emotional support chat with Luna

**Features**:
- Luna avatar with gold gradient
- Mood badge showing current emotional state
- Real-time chat interface
- Message bubbles (user/assistant styled differently)
- Typing indicator animation
- Quick reply buttons ("Let's talk", "Breathing exercise")
- Text input with voice button
- Send button with gold gradient
- Breathing exercise modal (BreathingCircle component)
- API integration for AI responses
- Fallback responses when API fails

**Navigation**:
- Back arrow → Home Page
- Breathing exercise → Modal overlay

---

### 5. Meditation Page (`MeditationPage.tsx`)

**Purpose**: Guided meditation session

**Features**:
- Circular timer with progress ring (sky blue)
- Time remaining display (MM:SS format)
- Session info (5 minute session)
- Breathing guide with phase text:
  - Inhale (4s)
  - Hold (2s)
  - Exhale (4s)
  - Rest (2s)
- Phase progress dots
- Playback controls (Skip Back, Play/Pause, Skip Forward)
- Animated breathing scale effect

**Navigation**:
- X button → Mood Response Page
- Session complete → Meditation Complete Page (TODO)

---

### 6. Meditation Complete Page (`MeditationCompletePage.tsx`)

**Purpose**: Success screen after completing meditation

**Features**:
- Sky blue success circle with lotus icon
- Title: "Inner Peace Achieved"
- Encouraging message
- Stats row:
  - Duration (e.g., 10:00)
  - Sessions count
  - Total Time
- Inspirational quote card (Buddha quote)
- Write in Journal button
- Return Home button

**Navigation**:
- Write in Journal → Journal Page
- Return Home → Home Page

---

### 7. Set Goal Page (`SetGoalPage.tsx`)

**Purpose**: Create a new personal goal

**Features**:
- Hero area with target icon (green gradient)
- Title: "Channel Your Energy"
- Form fields:
  - Goal input (text)
  - Deadline input with calendar icon
- Reminder frequency options (Daily/Weekly/None)
- Save Goal button (green gradient)

**Navigation**:
- Back arrow → Mood Response Page
- Save → Home Page (TODO: Goal Management)

---

### 8. Goal Management Page (`GoalManagementPage.tsx`)

**Purpose**: View and manage all personal goals

**Features**:
- Header with "My Goals" title
- Add goal button (+)
- Stats row:
  - Active goals count (green)
  - Completed goals count (gold)
  - Day Streak (red)
- Goal list with cards showing:
  - Goal icon and name
  - Due date or streak info
  - Progress bar with percentage
  - More options button
- Bottom tab bar (Goals active, Grid, Chart, Profile)

**Navigation**:
- Add button → Set Goal Page
- Goal card → Goal Detail Page

---

### 9. Goal Detail Page (`GoalDetailPage.tsx`)

**Purpose**: View and track individual goal progress

**Features**:
- Header with back and settings buttons
- Circular progress indicator (65%)
- Goal title
- Deadline with days remaining
- Milestones section:
  - Completed milestones (green check)
  - In Progress milestone (gold border + badge)
  - Pending milestones (gray border)
- Daily reminder toggle card
- Action buttons:
  - Check In (green gradient)
  - Share button

**Navigation**:
- Back → Goal Management Page
- Settings → Goal Reminder Page
- Check In → Check In Success Page

---

### 10. Goal Reminder Page (`GoalReminderPage.tsx`)

**Purpose**: Configure reminder settings for a goal

**Features**:
- Header with "Set Reminder" title
- Goal card showing current goal
- Frequency selector (Daily/Weekly/Custom)
- Time picker display (09:00 AM)
- Notification settings toggles:
  - Push Notification
  - Email Reminder
  - Sound Alert
- Save Reminder button (green gradient)

**Navigation**:
- Back → Goal Detail Page
- Save → Reminder Saved Page

---

### 11. Check In Success Page (`CheckInSuccessPage.tsx`)

**Purpose**: Success screen after goal check-in

**Features**:
- Green success circle with check icon
- Title: "Great Progress!"
- Progress card:
  - Goal name
  - Before/After progress comparison
  - Progress bar
  - Progress gain badge (+5%)
- Streak card:
  - Flame icon
  - Day streak count
  - Motivational message
- Next steps section:
  - Log Your Progress option
- Return Home button

**Navigation**:
- Log Progress → Journal Page
- Return Home → Home Page

---

### 12. Reminder Saved Page (`ReminderSavedPage.tsx`)

**Purpose**: Confirmation after saving reminder settings

**Features**:
- Gold success circle with bell-ring icon
- Title: "You're All Set!"
- Reminder details card:
  - Goal name
  - Frequency
  - Time
  - Notification types
- Next reminder preview card
- Action buttons:
  - View Goal (green gradient)
  - Return Home

**Navigation**:
- View Goal → Goal Detail Page
- Return Home → Home Page

---

### 13. Calming Music Page (`CalmingMusicPage.tsx`)

**Purpose**: Music player for relaxation

**Features**:
- Album art placeholder (blue-gray gradient)
- Track info (title, artist)
- Progress bar with timestamps
- Playback controls:
  - Shuffle toggle
  - Skip Back
  - Play/Pause (blue-gray gradient)
  - Skip Forward
  - Repeat toggle
- Up Next playlist:
  - Track cards with icon, title, duration
- Auto-advancement to next track

**Sample Tracks**:
- Peaceful Rain (Nature Sounds)
- Ocean Waves
- Forest Breeze

**Navigation**:
- X button → Mood Response Page

---

### 14. Release Exercise Page (`ReleaseExercisePage.tsx`)

**Purpose**: Physical exercises to release anger/tension

**Features**:
- Header with "Release Exercise" title
- Animated flame icon (red gradient with glow)
- Title: "Breathe with the Rhythm"
- Breathing guide circle:
  - Animated scale (inhale/exhale)
  - Phase text (Inhale/Hold/Exhale)
  - Phase duration display
- Exercise list:
  - Quick Workout (5-min high intensity)
  - Scream It Out
  - Write It Down → Journal
- Start Exercise button (red gradient)

**Navigation**:
- Back → Mood Response Page
- Write It Down → Journal Page

---

### 15. Session Complete Page (`SessionCompletePage.tsx`)

**Purpose**: Success screen after breathing/exercise session

**Features**:
- Green success circle with check icon
- Title: "Well Done!"
- Stats row:
  - Duration
  - Breath Cycles
  - Stress Level change
- Next actions list:
  - Talk to Luna
  - Write in Journal
- Return Home button

**Navigation**:
- Talk to Luna → First Aid Page
- Write in Journal → Journal Page
- Return Home → Home Page

---

### 16. Warm Hug Page (`WarmHugPage.tsx`)

**Purpose**: Comforting experience for feeling down

**Features**:
- Pulsating heart icon (gold gradient with glow)
- Title: "You're Not Alone"
- Message card:
  - Quote icon
  - Encouraging message from Luna
  - Luna avatar and name
- Quick action buttons:
  - Music → Calming Music Page
  - Chat → First Aid Page
  - Journal → Journal Page
- "Give Yourself a Hug" button (gold gradient)

**Navigation**:
- Back → Mood Response Page
- Action buttons → Respective pages

---

### 17. Journal Page (`JournalPage.tsx`)

**Purpose**: Write mood journal entries

**Features**:
- Header with save button (check icon)
- Date display with weekday
- Mood badge (color based on current mood)
- Title input placeholder
- Content textarea with line height for readability
- Bottom toolbar:
  - Image attachment button
  - Voice recording button
  - Location button
  - Word count display
  - AI Polish button (gold badge)

**Navigation**:
- Back → Previous page
- Save → Journal Saved Page (TODO)

---

### 18. Journal Saved Page (`JournalSavedPage.tsx`)

**Purpose**: Success screen after saving journal entry

**Features**:
- Gold success circle with book-heart icon
- Title: "Beautifully Written"
- Stats row:
  - Words count
  - Total Entries
  - Day Streak
- Mood Journey card:
  - Before mood icon
  - Arrow
  - After mood icon
- Action buttons:
  - View All Entries (gold gradient)
  - Return Home

**Navigation**:
- View All Entries → Journal list (TODO)
- Return Home → Home Page

---

## State Management

### App Store (Zustand)

**State Properties**:
- `user`: User session info (uid, nickname, isAuthenticated)
- `currentMood`: Selected mood type
- `moodIntensity`: Mood intensity (0-10)
- `mode`: Current app mode/page
- `messages`: Chat messages array
- `isTyping`: Chat typing indicator
- `isSidebarOpen`: UI state

**App Modes**:
```
idle | mood-check | first-aid | chat | meditation | meditation-complete |
goal | goal-management | goal-detail | goal-reminder | goal-checkin-success |
reminder-saved | music | exercise | exercise-complete | hug | journal | journal-saved
```

**Key Actions**:
- `startFirstAidMode(mood)`: Enter chat mode with Luna
- `startPositiveMoodMode(mood)`: Show mood response
- `goToAction(action)`: Navigate to action page
- `goBack()`: Navigate back based on current mode

---

## API Integration

### Chat API (`/api/chat`)

**Request**:
```typescript
{
  message: string;
  mood?: MoodType;
  context?: ChatMessage[];
  stream?: boolean;
}
```

**Response**:
```typescript
{
  message: string;
}
```

**Fallback**: Local response generator when API fails

---

## Component Library

### Core Components
- `MoodSelector`: 2x3 grid of mood buttons
- `BreathingCircle`: Animated breathing guide
- `PageTransition`: Framer Motion page transitions
- `ProtectedRoute`: Auth guard component

### Animation
- Framer Motion for all transitions
- Scale animations for mood selection
- Pulse animations for success circles
- Breathing scale animations

---

## File Structure

```
src/
├── components/
│   ├── animation/
│   │   ├── BreathingCircle.tsx
│   │   └── PageTransition.tsx
│   ├── mood/
│   │   ├── MoodSelector.tsx
│   │   └── index.ts
│   └── ProtectedRoute.tsx
├── contexts/
│   └── AuthContext.tsx
├── pages/
│   ├── HomePage.tsx
│   ├── LoginPage.tsx
│   ├── MoodResponsePage.tsx
│   ├── FirstAidPage.tsx
│   ├── MeditationPage.tsx
│   ├── MeditationCompletePage.tsx
│   ├── SetGoalPage.tsx
│   ├── GoalManagementPage.tsx
│   ├── GoalDetailPage.tsx
│   ├── GoalReminderPage.tsx
│   ├── CheckInSuccessPage.tsx
│   ├── ReminderSavedPage.tsx
│   ├── CalmingMusicPage.tsx
│   ├── ReleaseExercisePage.tsx
│   ├── SessionCompletePage.tsx
│   ├── WarmHugPage.tsx
│   ├── JournalPage.tsx
│   ├── JournalSavedPage.tsx
│   └── index.ts
├── services/
│   └── api.ts
├── stores/
│   └── useAppStore.ts
├── styles/
│   └── design-system.css
└── App.tsx
```

---

## Future Enhancements (TODO)

1. **History Page**: View past mood check-ins and trends
2. **Profile Page**: User settings and preferences
3. **Journal List**: View all journal entries
4. **Push Notifications**: Real-time reminders
5. **Data Persistence**: Save goals and journal to backend
6. **Statistics Dashboard**: Mood trends and insights
7. **Sharing Features**: Share progress on social media
8. **Theme Customization**: Light/dark mode toggle
