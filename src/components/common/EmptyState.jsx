import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon = Film,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  secondaryActionLabel,
  secondaryActionTo,
  className = '',
}) {
  return (
    <div
      className={`glass-surface flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center sm:px-10 sm:py-16 ${className}`}
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.1] bg-gradient-to-br from-cinema-red/20 via-cinema-elevated to-cinema-gold/15 shadow-cinema-card">
        <Icon className="h-7 w-7 text-cinema-gold" />
      </div>

      <h3 className="font-heading text-xl font-semibold text-white">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-cinema-muted">
          {description}
        </p>
      )}

      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && actionTo && (
            <Link to={actionTo}>
              <Button variant="primary">{actionLabel}</Button>
            </Link>
          )}
          {actionLabel && !actionTo && onAction && (
            <Button variant="primary" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryActionLabel && secondaryActionTo && (
            <Link to={secondaryActionTo}>
              <Button variant="secondary">{secondaryActionLabel}</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
