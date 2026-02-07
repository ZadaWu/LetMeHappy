import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronLeft, Heart, Quote, Sparkles, Music, MessageCircle, PenLine } from 'lucide-react';
import { requestWarmHug } from '../services/api';

interface WarmHugPageProps {
  onBack: () => void;
  onMusic?: () => void;
  onChat?: () => void;
  onJournal?: () => void;
}

interface ActionItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  action: 'music' | 'chat' | 'journal';
}

const actions: ActionItem[] = [
  { icon: Music, label: 'Music', action: 'music' },
  { icon: MessageCircle, label: 'Chat', action: 'chat' },
  { icon: PenLine, label: 'Journal', action: 'journal' },
];

export function WarmHugPage({ onBack, onMusic, onChat, onJournal }: WarmHugPageProps) {
  const [hugMessage, setHugMessage] = useState<string | null>(null);
  const [hugging, setHugging] = useState(false);

  const handleAction = (action: 'music' | 'chat' | 'journal') => {
    switch (action) {
      case 'music':
        onMusic?.();
        break;
      case 'chat':
        onChat?.();
        break;
      case 'journal':
        onJournal?.();
        break;
    }
  };

  const handleHug = async () => {
    setHugging(true);
    try {
      const res = await requestWarmHug();
      setHugMessage(res.message);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Warm hug failed';
      setHugMessage(message);
    } finally {
      setHugging(false);
    }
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
            Warm Hug
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            You're Not Alone
          </p>
        </div>

        <div className="w-10 h-10" />
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col px-7 py-5 gap-6">
        {/* Hug Area */}
        <div className="flex flex-col items-center gap-6">
          <motion.div
            className="w-[180px] h-[180px] rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle, #C9A962 0%, #8B7A42 100%)',
              boxShadow: '0 0 80px 20px rgba(201, 169, 98, 0.19)',
            }}
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Heart className="w-[72px] h-[72px] text-[var(--color-text-primary)]" />
          </motion.div>

          <h2 className="font-serif text-[32px] font-semibold text-[var(--color-text-primary)] text-center">
            You're Not Alone
          </h2>
          <p className="text-base text-[var(--color-text-muted)] text-center">
            Luna wants to give you a warm hug
          </p>
        </div>

        {/* Message Card */}
        <div className="bg-[#242426] rounded-[20px] p-6 flex flex-col gap-4">
          <Quote className="w-6 h-6 text-[var(--color-gold)]" />

          <p className="text-base text-[var(--color-text-primary)] leading-relaxed">
            Every low moment will pass, just like clouds will eventually part. You deserve to be loved, you deserve happiness. I'll always be here by your side.
          </p>

          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #C9A962 0%, #8B7A42 100%)',
              }}
            >
              <Sparkles className="w-[18px] h-[18px] text-[var(--color-bg-primary)]" />
            </div>
            <span className="text-sm text-[var(--color-text-muted)]">
              Luna · Your Soul Companion
            </span>
          </div>
        </div>

        {/* Actions Row */}
        <div className="flex gap-3">
          {actions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.action}
                onClick={() => handleAction(item.action)}
                className="flex-1 bg-[#242426] rounded-2xl p-4 flex flex-col items-center gap-2"
              >
                <Icon className="w-6 h-6 text-[var(--color-gold)]" />
                <span className="text-sm text-[var(--color-text-primary)]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Hug Button */}
        {hugMessage && (
          <p className="text-xs text-[var(--color-text-muted)] text-center">{hugMessage}</p>
        )}
        <button
          onClick={handleHug}
          disabled={hugging}
          className="w-full h-14 rounded-[28px] flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(90deg, #C9A962 0%, #8B7A42 100%)',
          }}
        >
          <Heart className="w-5 h-5 text-[var(--color-bg-primary)]" />
          <span className="text-base font-semibold text-[var(--color-bg-primary)]">
            {hugging ? 'Sending Hug...' : 'Give Yourself a Hug'}
          </span>
        </button>
      </main>
    </div>
  );
}
