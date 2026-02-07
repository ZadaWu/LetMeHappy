import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef, type ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'mood';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'ref' | 'children'> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children?: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)]
    text-[var(--color-text-inverse)]
    hover:opacity-90
    active:scale-[0.98]
    disabled:opacity-50 disabled:cursor-not-allowed
  `,
  secondary: `
    bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]
    border border-[var(--color-border-light)]
    hover:border-[var(--color-gold)]
    active:scale-[0.98]
    disabled:opacity-50 disabled:cursor-not-allowed
  `,
  ghost: `
    bg-transparent text-[var(--color-text-primary)]
    border border-[var(--color-border-light)]
    hover:bg-[var(--color-bg-secondary)] hover:border-[var(--color-gold)]
    active:scale-[0.98]
    disabled:text-[var(--color-text-muted)] disabled:cursor-not-allowed
  `,
  mood: `
    bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]
    border border-[var(--color-border-light)]
    hover:border-[var(--color-gold)]
    active:scale-[0.95]
  `,
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm rounded-[16px]',
  md: 'px-4 py-2 text-base rounded-[20px]',
  lg: 'px-6 py-3 text-lg rounded-[26px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        className={`
          inline-flex items-center justify-center gap-2
          font-medium transition-all
          focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)] focus:ring-offset-2 focus:ring-offset-[var(--color-bg-primary)]
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${className}
        `}
        disabled={disabled || isLoading}
        whileHover={{ scale: disabled ? 1 : 1.02 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        {...props}
      >
        {isLoading ? (
          <motion.span
            className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        ) : (
          leftIcon
        )}
        {children}
        {rightIcon}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
