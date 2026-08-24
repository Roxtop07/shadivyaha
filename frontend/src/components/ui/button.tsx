'use client';

import React from 'react';
import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'gold' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm active:scale-[0.98]';

    const variants = {
      primary:
        'bg-brand-burgundy-700 hover:bg-brand-burgundy-800 text-white focus:ring-brand-burgundy-600 shadow-brand-burgundy-900/20 border border-brand-burgundy-800',
      secondary:
        'bg-brand-emerald-700 hover:bg-brand-emerald-800 text-white focus:ring-brand-emerald-600',
      gold:
        'bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 hover:from-brand-gold-600 hover:to-brand-gold-700 text-brand-dark-900 font-semibold focus:ring-brand-gold-400 border border-brand-gold-400 shadow-luxury-gold',
      outline:
        'bg-white/80 hover:bg-brand-ivory-100 text-gray-800 border border-gray-300/80 hover:border-brand-gold-500 focus:ring-brand-burgundy-500',
      ghost:
        'bg-transparent hover:bg-brand-burgundy-50 text-brand-burgundy-800 hover:text-brand-burgundy-900 focus:ring-brand-burgundy-400 shadow-none',
      danger:
        'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-4 py-2 text-sm gap-2',
      lg: 'px-5 py-2.5 text-base gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={clsx(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-current" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
