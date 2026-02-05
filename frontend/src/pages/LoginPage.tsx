import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Sparkles, Mail } from 'lucide-react';

export function LoginPage() {
  const { user, signInWithGoogle, loading, error } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const navigate = useNavigate();

  // 如果已登录，跳转到主页
  useEffect(() => {
    if (user && !loading) {
      navigate('/', { replace: true });
    }
  }, [user, loading, navigate]);

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      await signInWithGoogle();
    } catch {
      // Error is handled in AuthContext
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col items-center justify-center p-10">
      {/* Content Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center gap-12 w-full max-w-sm"
      >
        {/* Logo Area */}
        <div className="flex flex-col items-center gap-6">
          {/* Logo Icon */}
          <div className="w-[88px] h-[88px] rounded-full border-2 border-[var(--color-gold)] flex items-center justify-center">
            <Sparkles className="w-9 h-9 text-[var(--color-gold)]" />
          </div>

          {/* Brand Text */}
          <div className="flex flex-col items-center gap-2">
            <h1 className="font-serif text-4xl font-light text-[var(--color-text-primary)] tracking-wider">
              Let Me Happy
            </h1>
            <p className="text-[13px] text-[var(--color-text-secondary)] tracking-wider">
              Your Emotional Companion
            </p>
          </div>
        </div>

        {/* Welcome Area */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-serif text-[28px] font-medium text-[var(--color-text-primary)]">
            Welcome
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] text-center">
            Track your emotions, find your balance
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full p-4 bg-[var(--color-bg-secondary)] border border-[#B85450] rounded-2xl text-[#B85450] text-sm text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Button Area */}
        <div className="flex flex-col items-center gap-5 w-full">
          {/* Google Sign In Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading || isSigningIn}
            className="w-[280px] flex items-center justify-center gap-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] text-[var(--color-text-primary)] font-medium py-4 px-8 rounded-[26px] transition-all duration-200 hover:border-[var(--color-gold)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSigningIn ? (
              <div className="w-5 h-5 border-2 border-[var(--color-text-secondary)] border-t-transparent rounded-full animate-spin" />
            ) : (
              <Mail className="w-5 h-5" />
            )}
            <span className="text-sm font-medium">
              {isSigningIn ? 'Signing in...' : 'Continue with Google'}
            </span>
          </button>

          {/* Terms */}
          <p className="text-[11px] text-[var(--color-text-muted)] text-center max-w-[260px]">
            By continuing, you agree to our Terms & Privacy Policy
          </p>
        </div>
      </motion.div>
    </div>
  );
}
