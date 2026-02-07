import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, Mic, Heart, CloudRain, Flame, Frown } from 'lucide-react';
import { BreathingCircle } from '../components/animation';
import { useAppStore } from '../stores/useAppStore';
import {
  sendChatMessage,
  getBillingStatus,
  createBillingCheckout,
  ApiError,
  type ChatMessage,
  type BillingStatusResponse,
} from '../services/api';

// Mood badge config
const moodBadgeConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; text: string }> = {
  sad: { icon: CloudRain, text: 'You seem to be feeling down today' },
  angry: { icon: Flame, text: 'You seem to be feeling frustrated' },
  down: { icon: Frown, text: 'You seem to be feeling low today' },
};

interface MessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
  isTyping?: boolean;
}

function MessageBubble({ role, content, timestamp, isTyping }: MessageBubbleProps) {
  if (role === 'system') {
    return null; // Don't show system messages in chat
  }

  const isUser = role === 'user';

  const formattedTime = timestamp
    ? timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <motion.div
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Avatar (only for assistant) */}
      {!isUser && (
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)',
          }}
        >
          <Heart className="w-3.5 h-3.5 text-[var(--color-text-inverse)]" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={`max-w-[260px] px-[18px] py-[14px] ${
          isUser
            ? 'rounded-[20px_4px_20px_20px]'
            : 'rounded-[4px_20px_20px_20px] bg-[var(--color-bg-secondary)]'
        }`}
        style={
          isUser
            ? { background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)' }
            : undefined
        }
      >
        {isTyping ? (
          <div className="flex items-center gap-1 px-2 py-1">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-1.5 h-1.5 bg-[var(--color-gold)] rounded-full"
                animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>
        ) : (
          <>
            <p
              className={`text-sm leading-[1.5] whitespace-pre-wrap ${
                isUser ? 'text-[var(--color-text-inverse)]' : 'text-[var(--color-text-primary)]'
              }`}
            >
              {content}
            </p>
            {timestamp && (
              <p
                className={`text-[10px] mt-2 ${
                  isUser ? 'text-[var(--color-text-inverse)]/50 text-right' : 'text-[var(--color-text-muted)]'
                }`}
              >
                {formattedTime}
              </p>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}

interface QuickReplyProps {
  text: string;
  highlighted?: boolean;
  onClick: () => void;
}

function QuickReply({ text, highlighted, onClick }: QuickReplyProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2.5 rounded-[20px] text-[13px] border transition-colors ${
        highlighted
          ? 'border-[var(--color-gold)] text-[var(--color-gold)] font-medium'
          : 'border-[var(--color-border-light)] text-[var(--color-text-primary)]'
      }`}
    >
      {text}
    </button>
  );
}

export function FirstAidPage() {
  const { messages, isTyping, addMessage, setTyping, currentMood, exitFirstAidMode } =
    useAppStore();
  const [showBreathing, setShowBreathing] = useState(false);
  const [input, setInput] = useState('');
  const [billing, setBilling] = useState<BillingStatusResponse | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<'monthly' | 'yearly' | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const moodBadge = moodBadgeConfig[currentMood || 'sad'] || moodBadgeConfig.sad;
  const BadgeIcon = moodBadge.icon;

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    void (async () => {
      try {
        const status = await getBillingStatus();
        setBilling(status);
        setShowPaywall(!status.usage.can_chat);
      } catch {
        setBilling(null);
      }
    })();
  }, []);

  const openCheckout = async (cycle: 'monthly' | 'yearly') => {
    try {
      setCheckoutLoading(cycle);
      const payload = await createBillingCheckout(cycle);
      window.open(payload.checkout_url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    addMessage({ role: 'user', content });
    setInput('');
    setTyping(true);

    try {
      const context: ChatMessage[] = messages.slice(-5).map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await sendChatMessage({
        message: content,
        mood: currentMood || undefined,
        context,
        stream: false,
      });

      setTyping(false);
      addMessage({
        role: 'assistant',
        content: response.message,
      });
      try {
        const status = await getBillingStatus();
        setBilling(status);
      } catch {
        // keep current billing snapshot
      }
    } catch (error) {
      console.error('API call failed, using fallback:', error);
      setTyping(false);

      if (error instanceof ApiError && error.code === 'CHAT_LIMIT_REACHED') {
        setShowPaywall(true);
        try {
          const status = await getBillingStatus();
          setBilling(status);
        } catch {
          // ignore
        }
        addMessage({
          role: 'assistant',
          content: 'You have reached the free chat limit. Upgrade for unlimited support anytime.',
        });
        return;
      }

      addMessage({
        role: 'assistant',
        content: getFallbackResponse(content, currentMood, messages.length),
      });
    }
  };

  const handleQuickReply = (text: string) => {
    if (text === "Breathing exercise") {
      setShowBreathing(true);
    } else {
      handleSendMessage(text);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  return (
    <div className="h-screen bg-[var(--color-bg-primary)] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 sticky top-0 z-20 flex items-center gap-4 pt-[60px] pb-4 px-7 bg-[var(--color-bg-secondary)] border-b border-[#2A2A2C]">
        <button
          onClick={exitFirstAidMode}
          className="w-10 h-10 rounded-[20px] flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-[var(--color-text-primary)]" />
        </button>

        <div className="flex items-center gap-3 flex-1">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)',
            }}
          >
            <Heart className="w-5 h-5 text-[var(--color-text-inverse)]" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-serif text-lg font-medium text-[var(--color-text-primary)]">
              Luna
            </span>
            <span className="text-[11px] text-[var(--color-gold)]">
              Your Emotional Companion
            </span>
          </div>
        </div>
      </header>

      {/* Breathing Exercise Modal */}
      <AnimatePresence>
        {showBreathing && (
          <motion.div
            className="absolute inset-0 z-50 bg-[var(--color-bg-primary)] flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <BreathingCircle
              isActive={showBreathing}
              size={150}
              inhaleDuration={4}
              holdDuration={2}
              exhaleDuration={4}
              restDuration={2}
            />
            <button
              onClick={() => setShowBreathing(false)}
              className="mt-8 text-[var(--color-text-secondary)] text-sm"
            >
              Done breathing
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
        {/* Mood Badge */}
        <div className="flex justify-center">
          <div className="flex items-center gap-2 px-4 py-2 rounded-[20px] bg-[#2A2A2C]">
            <BadgeIcon className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
            <span className="text-[11px] text-[var(--color-text-secondary)]">
              {moodBadge.text}
            </span>
          </div>
        </div>

        {/* Messages */}
        {messages
          .filter((msg) => msg.role !== 'system')
          .map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              timestamp={msg.timestamp}
            />
          ))}

        {/* Typing Indicator */}
        {isTyping && <MessageBubble role="assistant" content="" isTyping />}

        {/* Quick Replies (show after first AI message) */}
        {messages.length >= 2 && !isTyping && (
          <div className="flex gap-2.5 flex-wrap">
            <QuickReply text="Let's talk" highlighted onClick={() => handleQuickReply("Let's talk")} />
            <QuickReply text="Breathing exercise" onClick={() => handleQuickReply("Breathing exercise")} />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      {showPaywall && billing && (
        <div className="shrink-0 px-5 py-3 bg-[var(--color-bg-secondary)] border-t border-[#2A2A2C]">
          <div className="rounded-2xl border border-[#3A3A3C] p-4 bg-[#1F1F21]">
            <p className="text-sm font-medium text-[var(--color-text-primary)]">Free limit reached</p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Used {billing.usage.monthly_used}/{billing.usage.monthly_limit} this month.
              Daily fallback: {billing.usage.daily_used}/{billing.usage.daily_limit_after_monthly}.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => void openCheckout('monthly')}
                disabled={checkoutLoading !== null}
                className="flex-1 h-10 rounded-xl text-sm font-semibold text-[var(--color-bg-primary)]"
                style={{ background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)' }}
              >
                {checkoutLoading === 'monthly' ? 'Opening...' : '$5.99 / month'}
              </button>
              <button
                onClick={() => void openCheckout('yearly')}
                disabled={checkoutLoading !== null}
                className="flex-1 h-10 rounded-xl border border-[#4A4A4C] text-sm font-semibold text-[var(--color-text-primary)]"
              >
                {checkoutLoading === 'yearly' ? 'Opening...' : '$49.99 / year'}
              </button>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="shrink-0 sticky bottom-0 z-20 flex items-center gap-3 px-5 py-4 pb-8 bg-[var(--color-bg-secondary)] border-t border-[#2A2A2C]"
      >
        <div className="flex-1 flex items-center h-12 px-[18px] rounded-[24px] bg-[var(--color-bg-primary)] border border-[var(--color-border-light)]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share how you feel..."
            className="flex-1 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
          />
        </div>

        <button
          type="button"
          className="w-12 h-12 rounded-[24px] border border-[var(--color-border-light)] flex items-center justify-center"
        >
          <Mic className="w-5 h-5 text-[var(--color-text-secondary)]" />
        </button>

        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="w-12 h-12 rounded-[24px] flex items-center justify-center disabled:opacity-50"
          style={{
            background: 'linear-gradient(135deg, #C9A962 0%, #8B7845 100%)',
          }}
        >
          <Send className="w-5 h-5 text-[var(--color-text-inverse)]" />
        </button>
      </form>
    </div>
  );
}

// Fallback response generator
function getFallbackResponse(_userMessage: string, mood: string | null, msgCount: number): string {
  const responses: Record<string, string[]> = {
    sad: [
      "I hear you. Today sounds really tough... I'm here with you.",
      "It's okay to feel sad for a while. Let yourself feel it.",
      "Your feelings are valid. Would you like to try a quick breathing exercise together, or shall we talk more?",
    ],
    angry: [
      "That sounds really frustrating! Your anger is completely valid.",
      "I'm here to listen. Let it all out - sometimes we just need to vent.",
      "Would you like to try a release exercise, or do you want to talk more about what's bothering you?",
    ],
    down: [
      "I can feel that you're going through a hard time.",
      "It's okay to have low moments. I'm here to help lift your spirits.",
      "Sometimes just talking helps. What's been weighing on your mind?",
    ],
    default: [
      "I hear you. I can feel what you're going through.",
      "Feel free to share anything. I'm always here.",
      "No matter what happens, I'm on your side.",
    ],
  };

  const moodResponses = responses[mood || 'default'] || responses.default;
  const index = msgCount % moodResponses.length;
  return moodResponses[index];
}
