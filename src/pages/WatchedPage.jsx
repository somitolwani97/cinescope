import {
  CheckCircle2,
  Clock,
  Film,
  Heart,
  MessageSquare,
  Star,
  Tag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMovies } from '../hooks/useMovies';
import { formatRating, formatRuntime } from '../utils/formatters';
import { StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { SectionHeader } from '../components/common/SectionHeader';
import { MovieGrid } from '../components/movie/MovieGrid';
import { RatingDistribution } from '../components/movie/RatingDistribution';

export function WatchedPage() {
  const { watched, watchedStats } = useMovies();
  const {
    totalWatched,
    averageRating,
    totalRuntimeMinutes,
    topGenre,
    genreStats,
    ratingBuckets,
    decadeStats,
    favoritesCount,
    localReviewsCount,
  } = watchedStats;

  return (
    <div className="cinema-container space-y-10 pb-12 pt-8 sm:pt-10">
      <div>
        <StatusBadge label="Viewing History & Stats" tone="emerald" className="mb-3" />
        <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Watched Movies &amp; Statistics
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
          Track the films you&apos;ve finished, explore your personal movie
          statistics, and power CineScope&apos;s recommendation engine.
        </p>
      </div>

      {/* Primary Stats */}
      <section
        aria-label="Personal movie statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
              Watched
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cinema-red-soft text-cinema-red">
              <Film className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-white">
            {totalWatched}
          </p>
          <p className="mt-1 text-xs text-cinema-muted">
            {totalRuntimeMinutes > 0
              ? `${formatRuntime(totalRuntimeMinutes)} logged`
              : 'Movies completed'}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
              Avg Rating
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cinema-gold-soft text-cinema-gold">
              <Star className="h-4 w-4 fill-cinema-gold" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-cinema-gold">
            {averageRating > 0 ? formatRating(averageRating) : '—'}
          </p>
          <p className="mt-1 text-xs text-cinema-muted">Average movie score</p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
              Top Genre
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Tag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 truncate font-heading text-2xl font-bold text-white">
            {topGenre ? topGenre.name : '—'}
          </p>
          <p className="mt-1 text-xs text-cinema-muted">
            {topGenre
              ? `${topGenre.count} (${topGenre.percentage}%)`
              : 'Signals recs'}
          </p>
        </div>

        <Link
          to="/favorites"
          className="glass-surface rounded-2xl p-5 transition-colors hover:border-cinema-red/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
              Favorites
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cinema-red-soft text-cinema-red">
              <Heart className="h-4 w-4 fill-cinema-red" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-white">
            {favoritesCount}
          </p>
          <p className="mt-1 text-xs text-cinema-gold">Open Favorites →</p>
        </Link>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
              My Reviews
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.08] text-zinc-200">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-white">
            {localReviewsCount}
          </p>
          <p className="mt-1 text-xs text-cinema-muted">Saved locally</p>
        </div>
      </section>

      {/* Rating Distribution & Decades */}
      {totalWatched > 0 && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RatingDistribution buckets={ratingBuckets} />

          <div className="glass-surface rounded-2xl p-5 sm:p-6">
            <div className="mb-5">
              <div className="flex items-center gap-3">
                <span className="h-5 w-1 rounded-full bg-cinema-red" aria-hidden="true" />
                <h3 className="font-heading text-lg font-bold text-white">
                  Decade Breakdown
                </h3>
              </div>
              <p className="mt-1 pl-4 text-xs text-cinema-muted sm:text-sm">
                Eras represented across your watched history.
              </p>
            </div>

            {decadeStats.length === 0 ? (
              <p className="text-xs text-cinema-muted">
                No release dates available yet to compute eras.
              </p>
            ) : (
              <div className="space-y-3">
                {decadeStats.slice(0, 6).map((item) => (
                  <div key={item.decade} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-2 font-medium text-zinc-200">
                        <Clock className="h-3.5 w-3.5 text-cinema-gold" />
                        {item.decade}
                      </span>
                      <span className="text-cinema-muted">
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cinema-gold to-cinema-red transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Genre Breakdown */}
      {genreStats.length > 0 && (
        <section className="glass-surface rounded-2xl p-5 sm:p-6">
          <SectionHeader
            title="Genre Breakdown"
            subtitle="Click any genre to explore more matching movies."
            accent="gold"
            className="mb-4"
          />
          <div className="space-y-3.5">
            {genreStats.slice(0, 6).map((genre) => (
              <Link
                key={genre.id}
                to={`/genres?genre=${genre.id}`}
                className="group block space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-zinc-200 transition-colors group-hover:text-cinema-gold">
                    {genre.name}
                  </span>
                  <span className="text-cinema-muted">
                    {genre.count} ({genre.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cinema-red to-cinema-gold transition-all duration-500"
                    style={{ width: `${genre.percentage}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Watched Movie Grid */}
      <section>
        {watched.length > 0 && (
          <SectionHeader
            title="Watched History"
            subtitle="Move any title back to your Watchlist or remove it from history."
            accent="red"
          />
        )}

        <MovieGrid
          movies={watched}
          mode="watched"
          emptyContent={
            <EmptyState
              icon={CheckCircle2}
              title="No watched movies logged yet"
              description="Mark films as watched from any movie card or detail page. CineScope will track your average rating, rating distribution, runtime, and genre breakdown."
              actionLabel="Explore Movies"
              actionTo="/explore"
              secondaryActionLabel="Open Watchlist"
              secondaryActionTo="/watchlist"
            />
          }
        />
      </section>
    </div>
  );
}

export default WatchedPage;
