import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Calendar, BookOpen, Activity, Target, Sun, Smile, Zap, CloudRain, Flame, Frown } from 'lucide-react';
import { getHistoryByType, getHistoryTimeline, type HistoryTimelineItem } from '../services/api';

type HistoryFilter = 'all' | 'mood' | 'journal' | 'goal' | 'meditation';

type TimelineItem = {
  id: string;
  type: Exclude<HistoryFilter, 'all'>;
  title: string;
  subtitle?: string;
  timestamp: string;
  goalId?: string;
};

interface HistoryPageProps {
  onBack: () => void;
  onOpenGoals: () => void;
  onOpenGoalDetail: (goalId: string) => void;
}

const moodIconMap: Record<string, ComponentType<{ className?: string }>> = {
  peaceful: Sun,
  happy: Smile,
  excited: Zap,
  sad: CloudRain,
  angry: Flame,
  down: Frown,
};

function formatTime(ts: string): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function HistoryPage({ onBack, onOpenGoals, onOpenGoalDetail }: HistoryPageProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemsByFilter, setItemsByFilter] = useState<Record<HistoryFilter, TimelineItem[]>>({
    all: [],
    mood: [],
    journal: [],
    goal: [],
    meditation: [],
  });
  const [cursorByFilter, setCursorByFilter] = useState<Record<HistoryFilter, number | null>>({
    all: null,
    mood: null,
    journal: null,
    goal: null,
    meditation: null,
  });
  const [hasMoreByFilter, setHasMoreByFilter] = useState<Record<HistoryFilter, boolean>>({
    all: true,
    mood: true,
    journal: true,
    goal: true,
    meditation: true,
  });

  const mapItem = (item: HistoryTimelineItem): TimelineItem => ({
    id: item.id,
    type: item.type,
    title: item.title,
    subtitle: item.subtitle,
    timestamp: new Date(item.timestamp_ms).toISOString(),
    goalId: item.goal_id,
  });

  const loadPage = async (target: HistoryFilter, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const cursor = append ? cursorByFilter[target] || undefined : undefined;
      const response =
        target === 'all'
          ? await getHistoryTimeline(20, cursor)
          : await getHistoryByType(target, 20, cursor);
      const mapped = response.items.map(mapItem);

      setItemsByFilter((prev) => ({
        ...prev,
        [target]: append ? [...prev[target], ...mapped] : mapped,
      }));
      setCursorByFilter((prev) => ({ ...prev, [target]: response.next_cursor }));
      setHasMoreByFilter((prev) => ({ ...prev, [target]: response.has_more }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load history';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (itemsByFilter[filter].length === 0) {
      void loadPage(filter, false);
    }
  }, [filter]);

  const filtered = useMemo(() => itemsByFilter[filter], [filter, itemsByFilter]);

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>
        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">History</h1>
        <button
          onClick={onOpenGoals}
          className="h-11 px-4 rounded-full bg-[#242426] border border-[var(--color-border-light)] text-sm text-[var(--color-text-primary)]"
        >
          Goals
        </button>
      </header>

      <main className="flex-1 px-7 pb-7 flex flex-col gap-4 overflow-y-auto">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['all', 'mood', 'journal', 'goal', 'meditation'] as HistoryFilter[]).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap ${
                filter === item
                  ? 'bg-[#6E9E6E] text-[var(--color-text-primary)]'
                  : 'bg-[#242426] border border-[var(--color-border-light)] text-[var(--color-text-muted)]'
              }`}
            >
              {item === 'all' ? 'All' : item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        {loading && <p className="text-xs text-[var(--color-text-muted)]">Loading history...</p>}
        {error && <p className="text-xs text-[#B85454]">{error}</p>}
        {!loading && filtered.length === 0 && (
          <p className="text-xs text-[var(--color-text-muted)]">No history yet.</p>
        )}

        {filtered.map((item, index) => {
          const Icon =
            item.type === 'mood'
              ? moodIconMap[item.title.split(': ')[1]?.toLowerCase()] || Calendar
              : item.type === 'journal'
                ? BookOpen
                : item.type === 'meditation'
                  ? Activity
                  : Target;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.02 }}
              onClick={() => {
                if (item.type === 'goal' && item.goalId) {
                  onOpenGoalDetail(item.goalId);
                }
              }}
              className={`bg-[#242426] rounded-2xl p-4 flex items-start gap-3 ${
                item.type === 'goal' && item.goalId ? 'cursor-pointer active:opacity-85' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-[#303033] flex items-center justify-center">
                <Icon className="w-4 h-4 text-[var(--color-text-secondary)]" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-[var(--color-text-primary)]">{item.title}</p>
                {item.subtitle && <p className="text-xs text-[var(--color-text-muted)] mt-1">{item.subtitle}</p>}
              </div>
              <span className="text-[11px] text-[var(--color-text-muted)]">{formatTime(item.timestamp)}</span>
            </motion.div>
          );
        })}
        {!loading && hasMoreByFilter[filter] && filtered.length > 0 && (
          <button
            onClick={() => {
              void loadPage(filter, true);
            }}
            className="h-10 rounded-xl bg-[#242426] border border-[var(--color-border-light)] text-xs text-[var(--color-text-primary)]"
          >
            Load more
          </button>
        )}
      </main>
    </div>
  );
}
