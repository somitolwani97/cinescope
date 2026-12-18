import { Star } from 'lucide-react';
import { formatRating } from '../../utils/formatters';

export function RatingBadge({ rating, size = 'sm', className = '' }) {
  const formatted = formatRating(Number(rating));
  const isRated = formatted !== 'NR';

  const sizeStyles =
    size === 'lg'
      ? 'px-3 py-1.5 text-sm gap-1.5'
      : size === 'md'
      ? 'px-2.5 py-1 text-xs gap-1'
      : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-full border border-cinema-gold/30 bg-black/75 font-semibold tracking-wide text-cinema-gold backdrop-blur-md ${sizeStyles} ${className}`}
      aria-label={isRated ? `Rating ${formatted} out of 10` : 'Not yet rated'}
    >
      <Star
        className={`${size === 'lg' ? 'h-4 w-4' : 'h-3 w-3'} ${
          isRated ? 'fill-cinema-gold text-cinema-gold' : 'text-cinema-subtle'
        }`}
      />
      <span>{formatted}</span>
    </span>
  );
}

export function GenreBadge({ label, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-white/[0.1] bg-white/[0.06] px-2.5 py-0.5 text-xs font-medium text-zinc-200 backdrop-blur-sm ${className}`}
    >
      {label}
    </span>
  );
}

export function StatusBadge({ label, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'border-white/[0.12] bg-white/[0.06] text-zinc-200',
    red: 'border-cinema-red/35 bg-cinema-red-soft text-red-200',
    gold: 'border-cinema-gold/35 bg-cinema-gold-soft text-amber-200',
    emerald: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
        tones[tone] || tones.neutral
      } ${className}`}
    >
      {label}
    </span>
  );
}
