import { Bookmark, CheckCircle2, Info, X } from 'lucide-react';
import { useMovies } from '../../hooks/useMovies';

export function Toast() {
  const { toast, dismissToast } = useMovies();

  if (!toast) return null;

  const variants = {
    gold: {
      border: 'border-cinema-gold/40',
      icon: Bookmark,
      iconColor: 'text-cinema-gold',
    },
    success: {
      border: 'border-emerald-500/40',
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
    },
    info: {
      border: 'border-white/[0.15]',
      icon: Info,
      iconColor: 'text-zinc-300',
    },
  };

  const config = variants[toast.variant] || variants.info;
  const Icon = config.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0"
    >
      <div
        className={`pointer-events-auto flex items-center gap-3 rounded-2xl border ${config.border} bg-cinema-elevated/95 px-4 py-3 text-sm text-white shadow-cinema-nav backdrop-blur-xl animate-slide-up`}
      >
        <Icon className={`h-[18px] w-[18px] shrink-0 ${config.iconColor}`} />
        <p className="flex-1 text-xs font-medium text-zinc-100 sm:text-sm">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-cinema-muted transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default Toast;
