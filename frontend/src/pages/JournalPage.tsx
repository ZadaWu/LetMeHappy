import { useState } from 'react';
import { ChevronLeft, Check, Sun, Image, Mic, MapPin, Sparkles } from 'lucide-react';
import type { MoodType } from '../components/mood';

interface JournalPageProps {
  onBack: () => void;
  mood?: MoodType;
}

const moodIcons: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  peaceful: { icon: Sun, label: 'Peaceful', color: '#87CEEB' },
  happy: { icon: Sun, label: 'Happy', color: '#C9A962' },
  excited: { icon: Sun, label: 'Excited', color: '#6E9E6E' },
  sad: { icon: Sun, label: 'Sad', color: '#7A9EBF' },
  angry: { icon: Sun, label: 'Angry', color: '#B85454' },
  down: { icon: Sun, label: 'Down', color: '#8A8A8A' },
};

export function JournalPage({ onBack, mood = 'peaceful' }: JournalPageProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const moodConfig = moodIcons[mood] || moodIcons.peaceful;
  const MoodIcon = moodConfig.icon;

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    weekday: 'long',
  });

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

  const handleSave = () => {
    console.log('Saving journal:', { title, content, mood });
    onBack();
  };

  const handleAIPolish = () => {
    console.log('AI Polish requested');
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-4 pt-[60px] pb-4 px-7">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-[20px] bg-[#242426] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <div className="flex-1 flex flex-col">
          <h1 className="font-serif text-xl font-semibold text-[var(--color-text-primary)]">
            Mood Journal
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Write Your Heart
          </p>
        </div>

        <button
          onClick={handleSave}
          className="w-10 h-10 rounded-[20px] bg-[var(--color-gold)]/20 flex items-center justify-center"
        >
          <Check className="w-5 h-5 text-[var(--color-gold)]" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col px-7 py-4 gap-4">
        {/* Date Row */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--color-text-muted)]">{dateStr}</span>
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
            style={{ backgroundColor: `${moodConfig.color}20` }}
          >
            <div style={{ color: moodConfig.color }}>
              <MoodIcon className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-medium" style={{ color: moodConfig.color }}>
              {moodConfig.label}
            </span>
          </div>
        </div>

        {/* Title Input */}
        <div className="py-4 border-b border-[var(--color-border-light)]">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give today's mood a title..."
            className="w-full bg-transparent font-serif text-2xl font-semibold text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 py-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind today? Let your thoughts flow freely..."
            className="w-full h-full bg-transparent text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none resize-none leading-[1.8]"
          />
        </div>

        {/* Toolbar */}
        <div className="h-14 px-4 rounded-2xl bg-[#242426] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="p-2">
              <Image className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
            </button>
            <button className="p-2">
              <Mic className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
            </button>
            <button className="p-2">
              <MapPin className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-[var(--color-text-muted)]">
              {wordCount} words
            </span>
            <button
              onClick={handleAIPolish}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-gold)]/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-gold)]" />
              <span className="text-xs font-medium text-[var(--color-gold)]">
                AI Polish
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
