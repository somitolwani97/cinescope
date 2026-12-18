import { CalendarClock, CheckCircle2, HelpCircle } from 'lucide-react';
import { getReleaseCountdown } from '../../utils/releaseUtils';

export function ReleaseStatusBadge({
  status,
  showCountdown = false,
  className = '',
}) {
  if (!status) return null;

  const toneStyles = {
    released: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200',
    upcoming: 'border-cinema-gold/40 bg-cinema-gold/15 text-amber-200',
    regional_unconfirmed:
      'border-orange-500/35 bg-orange-500/15 text-orange-200',
    unknown: 'border-white/[0.15] bg-black/65 text-zinc-300',
  };

  const Icon =
    status.code === 'released'
      ? CheckCircle2
      : status.code === 'upcoming'
      ? CalendarClock
      : HelpCircle;

  const countdown =
    showCountdown && status.code === 'upcoming' && status.date
      ? getReleaseCountdown(status.date)
      : null;

  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md ${
          toneStyles[status.code] || toneStyles.unknown
        }`}
      >
        <Icon className="h-3 w-3" />
        <span>{status.badgeLabel || status.label}</span>
      </span>

      {countdown && (
        <span className="inline-flex items-center rounded-full border border-cinema-red/35 bg-cinema-red-soft px-2 py-0.5 text-[10px] font-semibold tracking-wide text-red-200 backdrop-blur-md">
          {countdown}
        </span>
      )}
    </span>
  );
}

export default ReleaseStatusBadge;
