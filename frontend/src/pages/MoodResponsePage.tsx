import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Sun,
  Smile,
  Zap,
  CloudRain,
  Flame,
  Frown,
  Wind,
  PenLine,
  Rocket,
  Share2,
  MessageCircle,
  Headphones,
  Activity,
  Heart,
  type LucideIcon,
} from 'lucide-react';
import type { MoodType } from '../components/mood';

interface MoodConfig {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
  colorDark: string;
  primaryAction: {
    icon: LucideIcon;
    text: string;
    action: string;
  };
  secondaryAction: {
    icon: LucideIcon;
    text: string;
    action: string;
  };
}

const moodConfigs: Record<string, MoodConfig> = {
  peaceful: {
    icon: Sun,
    title: "You're Feeling Peaceful",
    description: "A calm mind is a powerful mind.\nEmbrace this serene moment.",
    color: '#87CEEB',
    colorDark: '#5BA3C0',
    primaryAction: {
      icon: Wind,
      text: 'Start Meditation',
      action: 'meditation',
    },
    secondaryAction: {
      icon: PenLine,
      text: 'Write in Journal',
      action: 'journal',
    },
  },
  happy: {
    icon: Smile,
    title: "You're Feeling Happy!",
    description: "What a wonderful state of mind.\nKeep nurturing this positive energy.",
    color: '#C9A962',
    colorDark: '#8B7845',
    primaryAction: {
      icon: Share2,
      text: 'Share This Moment',
      action: 'share',
    },
    secondaryAction: {
      icon: PenLine,
      text: 'Write in Journal',
      action: 'journal',
    },
  },
  excited: {
    icon: Zap,
    title: "You're Feeling Excited!",
    description: "What incredible energy you have!\nChannel it into something amazing.",
    color: '#6E9E6E',
    colorDark: '#4A7A4A',
    primaryAction: {
      icon: Rocket,
      text: 'Set a Goal',
      action: 'goal',
    },
    secondaryAction: {
      icon: Share2,
      text: 'Share This Energy',
      action: 'share',
    },
  },
  sad: {
    icon: CloudRain,
    title: "It's Okay to Feel Sad",
    description: "Your feelings are valid. Let yourself\nfeel, and know I'm here for you.",
    color: '#7A9EBF',
    colorDark: '#5A7A9A',
    primaryAction: {
      icon: MessageCircle,
      text: 'Talk to Luna',
      action: 'chat',
    },
    secondaryAction: {
      icon: Headphones,
      text: 'Listen to Calming Music',
      action: 'music',
    },
  },
  angry: {
    icon: Flame,
    title: 'Feeling Angry?',
    description: "Anger is a natural emotion. Let's find\na healthy way to release this energy.",
    color: '#B85454',
    colorDark: '#8B3A3A',
    primaryAction: {
      icon: Activity,
      text: 'Release Exercise',
      action: 'exercise',
    },
    secondaryAction: {
      icon: MessageCircle,
      text: 'Talk to Luna',
      action: 'chat',
    },
  },
  down: {
    icon: Frown,
    title: 'Feeling a Bit Down',
    description: "It's okay to have low moments.\nI'm here to help lift your spirits.",
    color: '#8A8A8A',
    colorDark: '#5A5A5A',
    primaryAction: {
      icon: Heart,
      text: 'Get a Warm Hug',
      action: 'hug',
    },
    secondaryAction: {
      icon: MessageCircle,
      text: 'Talk to Luna',
      action: 'chat',
    },
  },
};

type ActionMode = 'meditation' | 'goal' | 'music' | 'exercise' | 'hug' | 'journal';

interface MoodResponsePageProps {
  mood: MoodType;
  onBack: () => void;
  onChat: () => void;
  onAction?: (action: ActionMode) => void;
}

export function MoodResponsePage({ mood, onBack, onChat, onAction }: MoodResponsePageProps) {
  const config = moodConfigs[mood] || moodConfigs.happy;
  const MoodIcon = config.icon;
  const PrimaryIcon = config.primaryAction.icon;
  const SecondaryIcon = config.secondaryAction.icon;

  const handleAction = (action: string) => {
    switch (action) {
      case 'chat':
        onChat();
        break;
      case 'share':
        // Share functionality using Web Share API if available
        if (navigator.share) {
          navigator.share({
            title: 'Let Me Happy',
            text: `I'm feeling ${mood} today!`,
          });
        }
        break;
      case 'journal':
      case 'meditation':
      case 'music':
      case 'exercise':
      case 'goal':
      case 'hug':
        onAction?.(action as ActionMode);
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between pt-[60px] pb-5 px-7">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <h1 className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
          Mood Recorded
        </h1>

        <div className="w-11 h-11" />
      </header>

      {/* Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-7 py-10 gap-12">
        {/* Celebration Area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-8"
        >
          {/* Icon Area with Glow */}
          <div className="relative w-[200px] h-[200px]">
            {/* Glow Circle */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: `radial-gradient(circle, ${config.color}30 0%, transparent 70%)`,
              }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Main Circle */}
            <div
              className="absolute top-10 left-10 w-[120px] h-[120px] rounded-full flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${config.color} 0%, ${config.colorDark} 100%)`,
              }}
            >
              <MoodIcon className="w-14 h-14 text-[var(--color-text-inverse)]" />
            </div>
          </div>

          {/* Text Area */}
          <div className="flex flex-col items-center gap-3">
            <h2 className="font-serif text-[32px] font-light text-[var(--color-text-primary)] text-center">
              {config.title}
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)] text-center leading-relaxed whitespace-pre-line max-w-[280px]">
              {config.description}
            </p>
          </div>
        </motion.div>

        {/* Action Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col items-center gap-4 w-full"
        >
          {/* Primary Button */}
          <button
            onClick={() => handleAction(config.primaryAction.action)}
            className="w-[280px] flex items-center justify-center gap-2.5 py-4 px-8 rounded-[26px]"
            style={{
              background: `linear-gradient(135deg, ${config.color} 0%, ${config.colorDark} 100%)`,
            }}
          >
            <PrimaryIcon className="w-[18px] h-[18px] text-[var(--color-text-inverse)]" />
            <span className="text-sm font-medium text-[var(--color-text-inverse)]">
              {config.primaryAction.text}
            </span>
          </button>

          {/* Secondary Button */}
          <button
            onClick={() => handleAction(config.secondaryAction.action)}
            className="w-[280px] flex items-center justify-center gap-2.5 py-4 px-8 rounded-[26px] bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)]"
          >
            <SecondaryIcon className="w-[18px] h-[18px] text-[var(--color-text-primary)]" />
            <span className="text-sm font-medium text-[var(--color-text-primary)]">
              {config.secondaryAction.text}
            </span>
          </button>

          {/* Home Link */}
          <button
            onClick={onBack}
            className="text-[13px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors mt-2"
          >
            Return Home
          </button>
        </motion.div>
      </main>
    </div>
  );
}
