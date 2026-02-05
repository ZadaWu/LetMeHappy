import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

type MessageRole = 'user' | 'assistant' | 'system';

interface ChatBubbleProps {
  role: MessageRole;
  content: string;
  timestamp?: Date;
  isTyping?: boolean;
  avatar?: ReactNode;
}

const roleStyles: Record<MessageRole, { container: string; bubble: string }> = {
  user: {
    container: 'flex-row-reverse',
    bubble: `
      bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)]
      text-[var(--color-text-inverse)]
      rounded-[20px] rounded-br-[8px]
    `,
  },
  assistant: {
    container: 'flex-row',
    bubble: `
      bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]
      rounded-[20px] rounded-bl-[8px]
      border border-[var(--color-border-light)]
    `,
  },
  system: {
    container: 'justify-center',
    bubble: `
      bg-[var(--color-bg-secondary)]/50 text-[var(--color-text-secondary)]
      rounded-full text-sm px-4 py-1.5
    `,
  },
};

const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-2">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="w-1.5 h-1.5 bg-[var(--color-gold)] rounded-full"
        animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
        transition={{
          duration: 1,
          repeat: Infinity,
          delay: i * 0.2,
          ease: 'easeInOut',
        }}
      />
    ))}
  </div>
);

export function ChatBubble({
  role,
  content,
  timestamp,
  isTyping = false,
  avatar,
}: ChatBubbleProps) {
  const styles = roleStyles[role];

  return (
    <motion.div
      className={`flex items-end gap-2 mb-3 ${styles.container}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {/* Avatar (for user and assistant) */}
      {role !== 'system' && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full overflow-hidden bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] flex items-center justify-center">
          {avatar || (
            <span className="text-xs text-[var(--color-text-secondary)]">
              {role === 'user' ? 'U' : 'AI'}
            </span>
          )}
        </div>
      )}

      {/* Message Bubble */}
      <div className={`max-w-[75%] ${role === 'system' ? 'max-w-full' : ''}`}>
        <div
          className={`
            px-4 py-2.5
            ${styles.bubble}
          `}
        >
          {isTyping ? (
            <TypingIndicator />
          ) : (
            <p className="whitespace-pre-wrap break-words leading-relaxed">
              {content}
            </p>
          )}
        </div>

        {/* Timestamp */}
        {timestamp && role !== 'system' && (
          <p
            className={`
              text-xs text-[var(--color-text-muted)] mt-1
              ${role === 'user' ? 'text-right' : 'text-left'}
            `}
          >
            {timestamp.toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </motion.div>
  );
}
