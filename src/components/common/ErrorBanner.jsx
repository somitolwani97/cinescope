import { AlertTriangle, Info, KeyRound } from 'lucide-react';

export function ErrorBanner({
  title = 'Something went wrong',
  message,
  variant = 'error',
  action,
  className = '',
}) {
  const styles = {
    error: {
      wrapper: 'border-red-500/30 bg-red-950/30 text-red-100',
      iconWrap: 'bg-red-500/15 text-red-300',
      Icon: AlertTriangle,
    },
    info: {
      wrapper: 'border-cinema-gold/25 bg-cinema-gold/[0.06] text-zinc-100',
      iconWrap: 'bg-cinema-gold/15 text-cinema-gold',
      Icon: Info,
    },
    config: {
      wrapper: 'border-cinema-gold/30 bg-gradient-to-r from-cinema-gold/[0.08] via-cinema-surface/90 to-cinema-red/[0.06] text-zinc-100',
      iconWrap: 'bg-cinema-gold/15 text-cinema-gold',
      Icon: KeyRound,
    },
  };

  const current = styles[variant] || styles.error;
  const Icon = current.Icon;

  return (
    <div
      role="status"
      className={`flex flex-col gap-4 rounded-2xl border p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-5 ${current.wrapper} ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${current.iconWrap}`}
        >
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <div>
          <h3 className="font-heading text-sm font-semibold text-white sm:text-base">
            {title}
          </h3>
          {message && (
            <p className="mt-1 text-xs leading-relaxed text-cinema-muted sm:text-sm">
              {message}
            </p>
          )}
        </div>
      </div>

      {action && <div className="shrink-0 pl-12 sm:pl-0">{action}</div>}
    </div>
  );
}

export default ErrorBanner;
