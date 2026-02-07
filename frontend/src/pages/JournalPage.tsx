import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Check, Sun, Smile, Zap, CloudRain, Flame, Frown, Image, Mic, MapPin, Sparkles } from 'lucide-react';
import type { MoodType } from '../components/mood';
import { createJournalEntry, polishJournalEntry, type JournalEntryResponse } from '../services/api';

interface JournalPageProps {
  onBack: () => void;
  onSave: (entry: JournalEntryResponse, moodBefore: MoodType) => void;
  mood?: MoodType;
}

const moodIcons: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  peaceful: { icon: Sun, label: 'Peaceful', color: '#87CEEB' },
  happy: { icon: Smile, label: 'Happy', color: '#C9A962' },
  excited: { icon: Zap, label: 'Excited', color: '#6E9E6E' },
  sad: { icon: CloudRain, label: 'Sad', color: '#7A9EBF' },
  angry: { icon: Flame, label: 'Angry', color: '#B85454' },
  down: { icon: Frown, label: 'Down', color: '#8A8A8A' },
};

function parsePolishedContent(raw: string): { title?: string; body: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { body: '' };

  // Match both Chinese and English prefixes, e.g.:
  // 标题：xxx\n正文：yyy
  // Title: xxx\nBody: yyy
  const titleMatch = trimmed.match(/(?:^|\n)\s*(?:标题|title)\s*[:：]\s*(.+)/i);
  const bodyMatch = trimmed.match(/(?:^|\n)\s*(?:正文|body|content)\s*[:：]\s*([\s\S]+)/i);

  const parsedTitle = titleMatch?.[1]?.trim();
  const parsedBody = bodyMatch?.[1]?.trim();

  if (parsedBody) {
    return {
      title: parsedTitle,
      body: parsedBody,
    };
  }

  // Fallback: no structured markers, keep as body.
  return { body: trimmed };
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  // Count CJK characters so Chinese input does not stay at 0.
  const cjkChars = trimmed.match(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g) || [];
  const cjkCount = cjkChars.length;

  // Count latin/number words from the non-CJK part.
  const nonCjkText = trimmed.replace(/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/g, ' ');
  const latinWords = nonCjkText.split(/\s+/).filter(Boolean);

  return cjkCount + latinWords.length;
}

export function JournalPage({ onBack, onSave, mood = 'peaceful' }: JournalPageProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const moodConfig = moodIcons[mood] || moodIcons.peaceful;
  const MoodIcon = moodConfig.icon;

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    weekday: 'long',
  });

  const wordCount = countWords(content);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 260)}px`;
  }, [content]);

  const handleSave = async () => {
    if (!content.trim()) {
      setSaveError('Please write something before saving.');
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    try {
      const entry = await createJournalEntry({
        title: title.trim() || undefined,
        content: content.trim(),
        mood,
      });
      onSave(entry, mood);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save journal.';
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAIPolish = async () => {
    if (!content.trim()) {
      setSaveError('Please write some content first.');
      return;
    }
    setIsPolishing(true);
    setSaveError(null);
    try {
      const res = await polishJournalEntry({
        title: title.trim() || undefined,
        content: content.trim(),
      });
      const parsed = parsePolishedContent(res.polished_content);
      if (parsed.title) {
        setTitle(parsed.title);
      }
      setContent(parsed.body);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to polish journal.';
      setSaveError(message);
    } finally {
      setIsPolishing(false);
    }
  };

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleImageChange = (event: { target: HTMLInputElement }) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setContent((prev) => `${prev}${prev.trim() ? '\n\n' : ''}[Image] ${file.name}`);
    event.target.value = '';
  };

  const handleInsertLocation = () => {
    if (!navigator.geolocation) {
      setSaveError('Location is not supported in this browser.');
      return;
    }
    setIsLocating(true);
    setSaveError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const locationLine = `[Location] ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        setContent((prev) => `${prev}${prev.trim() ? '\n\n' : ''}${locationLine}`);
        setIsLocating(false);
      },
      (error) => {
        setSaveError(`Failed to get location: ${error.message}`);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleVoiceInput = () => {
    type BrowserWindow = Window & {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((event: unknown) => void) | null;
        onerror: ((event: unknown) => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((event: unknown) => void) | null;
        onerror: ((event: unknown) => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };

    const win = window as BrowserWindow;
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setSaveError('Voice input is not supported in this browser.');
      return;
    }

    setSaveError(null);
    const recognition = new RecognitionCtor();
    recognition.lang = 'zh-CN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setIsRecording(true);

    recognition.onresult = (event: unknown) => {
      const resultEvent = event as {
        results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
      };
      const transcript = resultEvent.results?.[0]?.[0]?.transcript?.trim();
      if (!transcript) return;
      setContent((prev) => `${prev}${prev.trim() ? '\n\n' : ''}${transcript}`);
    };

    recognition.onerror = (event: unknown) => {
      const errorEvent = event as { error?: string };
      setSaveError(`Voice input failed: ${errorEvent.error || 'unknown'}`);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col overflow-hidden">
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
          disabled={isSaving}
          className="w-10 h-10 rounded-[20px] bg-[var(--color-gold)]/20 flex items-center justify-center"
        >
          {isSaving ? (
            <span className="text-xs text-[var(--color-gold)]">...</span>
          ) : (
            <Check className="w-5 h-5 text-[var(--color-gold)]" />
          )}
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col px-7 py-4 gap-4 overflow-y-auto">
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />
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
        <div className="flex-1 py-4 min-h-0">
          {saveError && (
            <p className="mb-3 text-xs text-[#B85454]">{saveError}</p>
          )}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind today? Let your thoughts flow freely..."
            className="w-full min-h-[180px] bg-transparent text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none resize-none leading-[1.8] overflow-hidden"
          />
        </div>

        {/* Toolbar */}
        <div className="h-14 px-4 rounded-2xl bg-[#242426] flex items-center justify-between sticky bottom-0">
          <div className="flex items-center gap-4">
            <button onClick={handleImageClick} className="p-2">
              <Image className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
            </button>
            <button onClick={handleVoiceInput} className="p-2" disabled={isRecording}>
              <Mic className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
            </button>
            <button onClick={handleInsertLocation} className="p-2" disabled={isLocating}>
              <MapPin className="w-[22px] h-[22px] text-[var(--color-text-muted)]" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-[var(--color-text-muted)]">
              {wordCount} words
            </span>
            <button
              onClick={handleAIPolish}
              disabled={isPolishing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-gold)]/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-gold)]" />
              <span className="text-xs font-medium text-[var(--color-gold)]">
                {isPolishing ? 'Polishing...' : 'AI Polish'}
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
