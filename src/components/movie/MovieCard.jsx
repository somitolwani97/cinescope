import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Eye,
  Heart,
  RotateCcw,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  formatReleaseDate,
  getPosterUrl,
  getReleaseYear,
} from '../../utils/formatters';
import { getReleaseStatus } from '../../utils/releaseUtils';
import { useMovies } from '../../hooks/useMovies';
import { RatingBadge } from '../common/Badge';
import { PosterFallback } from '../common/PosterFallback';
import { ReleaseStatusBadge } from '../common/ReleaseStatusBadge';

/**
 * Reusable MovieCard component with quick Watchlist, Watched, Favorite,
 * Compare actions, optional release status badge, and smooth hover motion.
 */
export function MovieCard({
  movie,
  mode = 'default',
  showReleaseStatus = false,
  showCountdown = false,
  showFullDate = false,
  className = '',
}) {
  const [imageError, setImageError] = useState(false);
  const {
    isInWatchlist,
    isWatched,
    isFavorite,
    isInCompare,
    toggleWatchlist,
    markAsWatched,
    removeFromWatchlist,
    removeFromWatched,
    removeFromFavorites,
    moveToWatchlist,
    toggleFavorite,
    toggleCompare,
    genreLookup,
  } = useMovies();

  if (!movie?.id) return null;

  const title = movie.title || movie.name || 'Untitled Movie';
  const year = getReleaseYear(movie.release_date);
  const posterUrl = !imageError ? getPosterUrl(movie.poster_path, 'w500') : null;
  const saved = isInWatchlist(movie.id);
  const seen = isWatched(movie.id);
  const favorited = isFavorite(movie.id);
  const comparing = isInCompare(movie.id);
  const releaseStatus = showReleaseStatus ? getReleaseStatus(movie) : null;

  const primaryGenre =
    movie.genres?.[0]?.name ||
    (movie.genre_ids?.[0] ? genreLookup[movie.genre_ids[0]] : null);

  const handleAction = (event, fn) => {
    event.preventDefault();
    event.stopPropagation();
    fn();
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-cinema border border-white/[0.07] bg-cinema-card shadow-cinema-card transition-all duration-300 hover:-translate-y-1 hover:border-cinema-gold/35 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.9)] ${className}`}
    >
      <Link
        to={`/movie/${movie.id}`}
        className="relative block aspect-[2/3] w-full overflow-hidden bg-cinema-elevated"
        aria-label={`View details for ${title}`}
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={`${title} poster`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <PosterFallback title={title} />
        )}

        {/* Top overlay: Rating + quick state + Favorite/Compare */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          <div className="pointer-events-none flex flex-col items-start gap-1.5">
            <RatingBadge rating={movie.vote_average} size="sm" />
            {seen && mode === 'default' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-black/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                <Check className="h-3 w-3" />
                Watched
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={(event) => handleAction(event, () => toggleFavorite(movie))}
              title={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
              aria-label={
                favorited
                  ? `Remove ${title} from Favorites`
                  : `Add ${title} to Favorites`
              }
              className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                favorited
                  ? 'border-cinema-red/70 bg-cinema-red text-white'
                  : 'border-white/[0.2] bg-black/70 text-zinc-200 hover:border-cinema-red/60 hover:text-red-300'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favorited ? 'fill-white' : ''}`} />
            </button>

            <button
              type="button"
              onClick={(event) => handleAction(event, () => toggleCompare(movie))}
              title={comparing ? 'Remove from Compare' : 'Add to Compare'}
              aria-label={
                comparing
                  ? `Remove ${title} from Compare`
                  : `Add ${title} to Compare`
              }
              className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                comparing
                  ? 'border-cinema-gold/70 bg-cinema-gold text-zinc-950'
                  : 'border-white/[0.2] bg-black/70 text-zinc-200 hover:border-cinema-gold/60 hover:text-cinema-gold'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom cinematic hover vignette + quick actions */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-card-vignette p-3 pt-14 opacity-100 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {mode === 'default' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => toggleWatchlist(movie))
                }
                aria-label={
                  saved
                    ? `Remove ${title} from Watchlist`
                    : `Add ${title} to Watchlist`
                }
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold backdrop-blur-md transition-all ${
                  saved
                    ? 'border-cinema-gold/60 bg-cinema-gold text-zinc-950 hover:bg-cinema-gold-hover'
                    : 'border-white/[0.18] bg-black/75 text-white hover:border-cinema-gold/60 hover:bg-black/90'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${saved ? 'fill-zinc-950' : ''}`}
                />
                <span>{saved ? 'Saved' : 'Watchlist'}</span>
              </button>

              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () =>
                    seen ? removeFromWatched(movie.id) : markAsWatched(movie)
                  )
                }
                title={seen ? 'Remove from Watched' : 'Mark as Watched'}
                aria-label={
                  seen
                    ? `Remove ${title} from Watched`
                    : `Mark ${title} as Watched`
                }
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border backdrop-blur-md transition-all ${
                  seen
                    ? 'border-emerald-500/60 bg-emerald-500/90 text-zinc-950'
                    : 'border-white/[0.18] bg-black/75 text-zinc-200 hover:border-emerald-400/60 hover:text-emerald-300'
                }`}
              >
                {seen ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          )}

          {mode === 'watchlist' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => markAsWatched(movie))
                }
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/20 px-2.5 py-2 text-xs font-semibold text-emerald-200 backdrop-blur-md transition-colors hover:bg-emerald-500/35"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Watched</span>
              </button>
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => removeFromWatchlist(movie.id))
                }
                title="Remove from Watchlist"
                aria-label={`Remove ${title} from Watchlist`}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-red-500/40 bg-red-500/20 text-red-200 backdrop-blur-md transition-colors hover:bg-red-500/35"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {mode === 'watched' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => moveToWatchlist(movie))
                }
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-cinema-gold/45 bg-cinema-gold/20 px-2.5 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md transition-colors hover:bg-cinema-gold/35"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Watchlist</span>
              </button>
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => removeFromWatched(movie.id))
                }
                title="Remove from Watched"
                aria-label={`Remove ${title} from Watched`}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-red-500/40 bg-red-500/20 text-red-200 backdrop-blur-md transition-colors hover:bg-red-500/35"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {mode === 'favorites' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => toggleWatchlist(movie))
                }
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-cinema-gold/45 bg-cinema-gold/20 px-2.5 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md transition-colors hover:bg-cinema-gold/35"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{saved ? 'Saved' : 'Watchlist'}</span>
              </button>
              <button
                type="button"
                onClick={(event) =>
                  handleAction(event, () => removeFromFavorites(movie.id))
                }
                title="Remove from Favorites"
                aria-label={`Remove ${title} from Favorites`}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-red-500/40 bg-red-500/20 text-red-200 backdrop-blur-md transition-colors hover:bg-red-500/35"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </Link>

      {/* Card footer info */}
      <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
        <Link
          to={`/movie/${movie.id}`}
          className="line-clamp-1 font-heading text-sm font-semibold text-zinc-100 transition-colors group-hover:text-cinema-gold"
          title={title}
        >
          {title}
        </Link>

        {showReleaseStatus && releaseStatus && (
          <ReleaseStatusBadge
            status={releaseStatus}
            showCountdown={showCountdown}
          />
        )}

        <div className="flex items-center justify-between gap-2 text-xs text-cinema-muted">
          <span className="truncate font-medium text-zinc-400">
            {showFullDate && movie.release_date
              ? formatReleaseDate(movie.release_date)
              : year}
          </span>
          {primaryGenre && !showFullDate && (
            <span className="truncate rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-zinc-300">
              {primaryGenre}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default MovieCard;
