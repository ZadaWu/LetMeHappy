import { motion } from 'framer-motion';
import { useState } from 'react';
import { Sun, Smile, Zap, CloudRain, Flame, Frown, type LucideIcon } from 'lucide-react';

export type MoodType = 'peaceful' | 'happy' | 'excited' | 'sad' | 'angry' | 'down';

interface MoodOption {
  type: MoodType;
  icon: LucideIcon;
  label: string;
  color: string;
}

const moodOptions: MoodOption[] = [
  {
    type: 'peaceful',
    icon: Sun,
    label: 'Peaceful',
    color: '#C9A962',
  },
  {
    type: 'happy',
    icon: Smile,
    label: 'Happy',
    color: '#C9A962',
  },
  {
    type: 'excited',
    icon: Zap,
    label: 'Excited',
    color: '#6E9E6E',
  },
  {
    type: 'sad',
    icon: CloudRain,
    label: 'Sad',
    color: '#6E6E70',
  },
  {
    type: 'angry',
    icon: Flame,
    label: 'Angry',
    color: '#B85450',
  },
  {
    type: 'down',
    icon: Frown,
    label: 'Down',
    color: '#6E6E70',
  },
];

interface MoodSelectorProps {
  selectedMood?: MoodType;
  onSelect: (mood: MoodType) => void;
  disabled?: boolean;
}

export function MoodSelector({
  selectedMood,
  onSelect,
  disabled = false,
}: MoodSelectorProps) {
  const [hoveredMood, setHoveredMood] = useState<MoodType | null>(null);

  // 分成两行，每行3个
  const row1 = moodOptions.slice(0, 3);
  const row2 = moodOptions.slice(3, 6);

  const renderMoodButton = (mood: MoodOption, index: number) => {
    const isSelected = selectedMood === mood.type;
    const isHovered = hoveredMood === mood.type;
    const Icon = mood.icon;

    return (
      <motion.button
        key={mood.type}
        className={`
          flex-1 flex flex-col items-center justify-center gap-2 h-[100px] rounded-[20px]
          bg-[var(--color-bg-secondary)] border transition-all duration-200
          ${isSelected ? 'border-[1.5px]' : 'border-[var(--color-border-light)]'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        style={{
          borderColor: isSelected ? mood.color : undefined,
        }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.05, duration: 0.3 }}
        whileHover={{ scale: disabled ? 1 : 1.02 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        onClick={() => !disabled && onSelect(mood.type)}
        onMouseEnter={() => setHoveredMood(mood.type)}
        onMouseLeave={() => setHoveredMood(null)}
        disabled={disabled}
      >
        <Icon
          className="w-7 h-7"
          color={mood.color}
        />
        <span
          className="font-serif text-base font-medium"
          style={{
            color: isSelected || isHovered ? mood.color : 'var(--color-text-primary)',
          }}
        >
          {mood.label}
        </span>
      </motion.button>
    );
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      <h3 className="font-serif text-[22px] font-medium text-[var(--color-text-primary)]">
        How are you feeling?
      </h3>

      <div className="flex flex-col gap-3">
        {/* Row 1 */}
        <div className="flex gap-3">
          {row1.map((mood, index) => renderMoodButton(mood, index))}
        </div>

        {/* Row 2 */}
        <div className="flex gap-3">
          {row2.map((mood, index) => renderMoodButton(mood, index + 3))}
        </div>
      </div>
    </div>
  );
}
