import { useState, useEffect, useRef } from 'react';
import {
  X,
  Music,
  Shuffle,
  SkipBack,
  Pause,
  Play,
  SkipForward,
  Repeat,
  Cloud,
  Wind,
} from 'lucide-react';

interface CalmingMusicPageProps {
  onBack: () => void;
}

interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number;
  icon: React.ComponentType<{ className?: string }>;
}

const tracks: Track[] = [
  { id: 1, title: 'Peaceful Rain', artist: 'Nature Sounds Collection', duration: 272, icon: Music },
  { id: 2, title: 'Ocean Waves', artist: 'Nature Sounds Collection', duration: 321, icon: Cloud },
  { id: 3, title: 'Forest Breeze', artist: 'Nature Sounds Collection', duration: 405, icon: Wind },
];

export function CalmingMusicPage({ onBack }: CalmingMusicPageProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(84); // 1:24
  const [isRepeat, setIsRepeat] = useState(true);
  const [isShuffle, setIsShuffle] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentTrack = tracks[currentTrackIndex];
  const progress = (currentTime / currentTrack.duration) * 100;

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= currentTrack.duration) {
            if (isRepeat) {
              return 0;
            }
            handleNext();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentTrack.duration, isRepeat]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev === 0 ? tracks.length - 1 : prev - 1));
    setCurrentTime(0);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev === tracks.length - 1 ? 0 : prev + 1));
    setCurrentTime(0);
  };

  const upNextTracks = tracks.filter((_, index) => index !== currentTrackIndex);

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <X className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Calming Music
        </h1>

        <div className="w-11 h-11" />
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col items-center px-7 py-5 gap-8">
        {/* Album Art */}
        <div
          className="w-[240px] h-[240px] rounded-3xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #7A9EBF 0%, #5A7A9A 100%)',
          }}
        >
          <Music className="w-20 h-20 text-[#1A1A1C]/30" />
        </div>

        {/* Track Info */}
        <div className="flex flex-col items-center gap-2">
          <h2 className="font-serif text-[28px] font-light text-[var(--color-text-primary)]">
            {currentTrack.title}
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            {currentTrack.artist}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full flex flex-col gap-2">
          <div className="w-full h-1 bg-[#3A3A3C] rounded-sm overflow-hidden">
            <div
              className="h-full rounded-sm"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #7A9EBF 0%, #5A7A9A 100%)',
              }}
            />
          </div>
          <div className="flex justify-between">
            <span className="text-[11px] text-[var(--color-text-muted)]">
              {formatTime(currentTime)}
            </span>
            <span className="text-[11px] text-[var(--color-text-muted)]">
              {formatTime(currentTrack.duration)}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setIsShuffle(!isShuffle)}
            className="w-12 h-12 rounded-full flex items-center justify-center"
          >
            <Shuffle
              className="w-5 h-5"
              style={{ color: isShuffle ? '#7A9EBF' : 'var(--color-text-muted)' }}
            />
          </button>

          <button
            onClick={handlePrev}
            className="w-14 h-14 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
          >
            <SkipBack className="w-6 h-6 text-[var(--color-text-primary)]" />
          </button>

          <button
            onClick={togglePlay}
            className="w-[72px] h-[72px] rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #7A9EBF 0%, #5A7A9A 100%)',
            }}
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 text-[var(--color-bg-primary)]" />
            ) : (
              <Play className="w-7 h-7 text-[var(--color-bg-primary)] ml-1" />
            )}
          </button>

          <button
            onClick={handleNext}
            className="w-14 h-14 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
          >
            <SkipForward className="w-6 h-6 text-[var(--color-text-primary)]" />
          </button>

          <button
            onClick={() => setIsRepeat(!isRepeat)}
            className="w-12 h-12 rounded-full flex items-center justify-center"
          >
            <Repeat
              className="w-5 h-5"
              style={{ color: isRepeat ? '#7A9EBF' : 'var(--color-text-muted)' }}
            />
          </button>
        </div>

        {/* Up Next */}
        <div className="w-full flex flex-col gap-3">
          <span className="text-[13px] font-medium text-[var(--color-text-muted)]">
            Up Next
          </span>
          {upNextTracks.map((track) => {
            const TrackIcon = track.icon;
            return (
              <button
                key={track.id}
                onClick={() => {
                  setCurrentTrackIndex(tracks.findIndex((t) => t.id === track.id));
                  setCurrentTime(0);
                }}
                className="w-full p-3 rounded-xl bg-[#242426] flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-lg bg-[#3A3A3C] flex items-center justify-center">
                  <TrackIcon className="w-5 h-5 text-[var(--color-text-muted)]" />
                </div>
                <div className="flex-1 flex flex-col items-start gap-1">
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    {track.title}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {formatTime(track.duration)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
