import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  actionTo,
  onAction,
  accent = 'red',
  className = '',
}) {
  const accentColor =
    accent === 'gold' ? 'bg-cinema-gold' : 'bg-cinema-red';

  return (
    <div
      className={`mb-5 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div>
        <div className="flex items-center gap-3">
          <span
            className={`h-6 w-1 rounded-full ${accentColor}`}
            aria-hidden="true"
          />
          <h2 className="font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-1.5 pl-4 text-sm text-cinema-muted">{subtitle}</p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-1 self-start pl-4 text-sm font-medium text-cinema-gold transition-colors hover:text-cinema-gold-hover sm:self-auto sm:pl-0"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}

      {actionLabel && !actionTo && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="group inline-flex items-center gap-1 self-start pl-4 text-sm font-medium text-cinema-gold transition-colors hover:text-cinema-gold-hover sm:self-auto sm:pl-0"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      )}
    </div>
  );
}

export default SectionHeader;
