import { forwardRef } from 'react';

const VARIANTS = {
  primary:
    'bg-cinema-red text-white hover:bg-cinema-red-hover shadow-cinema-glow-red border border-cinema-red/80',
  gold:
    'bg-cinema-gold text-zinc-950 font-semibold hover:bg-cinema-gold-hover shadow-cinema-glow-gold border border-cinema-gold/80',
  secondary:
    'bg-white/[0.08] text-cinema-text hover:bg-white/[0.14] border border-white/[0.12] backdrop-blur-md',
  outline:
    'bg-transparent text-cinema-text hover:bg-white/[0.06] border border-white/[0.18] hover:border-white/[0.3]',
  ghost:
    'bg-transparent text-cinema-muted hover:text-white hover:bg-white/[0.06] border border-transparent',
  danger:
    'bg-red-500/15 text-red-300 hover:bg-red-500/25 border border-red-500/30',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2.5 text-sm gap-2 rounded-xl',
  lg: 'px-6 py-3 text-sm sm:text-base gap-2.5 rounded-xl',
  icon: 'h-9 w-9 p-0 rounded-full justify-center',
  'icon-sm': 'h-8 w-8 p-0 rounded-full justify-center',
};

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    className = '',
    type = 'button',
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
