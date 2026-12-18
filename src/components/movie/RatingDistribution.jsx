import { motion } from 'framer-motion';

export function RatingDistribution({
  buckets = [],
  title = 'Rating Distribution',
  subtitle = 'Distribution of ratings across your watched movies.',
}) {
  const maxCount = Math.max(...buckets.map((b) => b.count), 1);
  const total = buckets.reduce((sum, b) => sum + b.count, 0);

  if (total === 0) return null;

  return (
    <div className="glass-surface rounded-2xl p-5 sm:p-6">
      <div className="mb-5">
        <div className="flex items-center gap-3">
          <span className="h-5 w-1 rounded-full bg-cinema-gold" aria-hidden="true" />
          <h3 className="font-heading text-lg font-bold text-white">{title}</h3>
        </div>
        {subtitle && (
          <p className="mt-1 pl-4 text-xs text-cinema-muted sm:text-sm">
            {subtitle}
          </p>
        )}
      </div>

      <div className="grid grid-cols-5 items-end gap-3 pt-2 sm:gap-4">
        {buckets.map((bucket) => {
          const heightPct = bucket.count > 0 ? Math.max((bucket.count / maxCount) * 100, 12) : 4;
          return (
            <div key={bucket.label} className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-zinc-200">
                {bucket.count}
              </span>
              <div className="flex h-28 w-full items-end overflow-hidden rounded-xl bg-white/[0.04] p-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full rounded-lg ${
                    bucket.count > 0
                      ? 'bg-gradient-to-t from-cinema-red to-cinema-gold'
                      : 'bg-white/[0.05]'
                  }`}
                />
              </div>
              <span className="text-[11px] font-medium text-cinema-muted">
                {bucket.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RatingDistribution;
