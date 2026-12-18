import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Info,
  Sparkles,
} from 'lucide-react';
import { getBackdropUrl, getReleaseYear } from '../../utils/formatters';
import { useMovies } from '../../hooks/useMovies';
import { Button } from '../common/Button';
import { GenreBadge, RatingBadge, StatusBadge } from '../common/Badge';

/**
 * Full-bleed cinematic Hero Banner featuring trending TMDB movies.
 * Supports switching between the top featured movies with subtle auto-rotation.
 */
export function HeroBanner({ movies = [] }) {
  const featured = movies.filter((m) => m?.id).slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [backdropErrorId, setBackdropErrorId] = useState(null);

  const {
    isInWatchlist,
    isWatched,
    toggleWatchlist,
    markAsWatched,
    removeFromWatched,
    genreLookup,
  } = useMovies();

  useEffect(() => {
    if (featured.length <= 1 || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [featured.length, isPaused]);

  useEffect(() => {
    if (activeIndex >= featured.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, featured.length]);

  if (featured.length === 0) return null;

  const movie = featured[activeIndex] || featured[0];
  const title = movie.title || movie.name || 'Featured Film';
  const backdropUrl =
    backdropErrorId !== movie.id
      ? getBackdropUrl(movie.backdrop_path || movie.poster_path, 'original')
      : null;
  const year = getReleaseYear(movie.release_date);
  const saved = isInWatchlist(movie.id);
  const seen = isWatched(movie.id);

  const genreLabels = (
    Array.isArray(movie.genres) && movie.genres.length > 0
      ? movie.genres.map((g) => g.name)
      : (movie.genre_ids || []).map((id) => genreLookup[id]).filter(Boolean)
  ).slice(0, 3);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % featured.length);
  };

  return (
    <section
      aria-label="Featured trending movie"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-cinema-surface shadow-cinema-card"
    >
      {/* Backdrop Image */}
      <AnimatePresence mode="wait">
        {backdropUrl ? (
          <motion.img
            key={movie.id}
            src={backdropUrl}
            alt={`${title} backdrop`}
            initial={{ opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.15 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            onError={() => setBackdropErrorId(movie.id)}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <div
            key="fallback-backdrop"
            className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_78%_28%,rgba(229,9,20,0.22),transparent_60%),linear-gradient(125deg,#171720_0%,#09090b_100%)]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Vignette Overlays */}
      <div className="absolute inset-0 bg-hero-vignette" aria-hidden="true" />
      <div className="absolute inset-0 bg-hero-bottom" aria-hidden="true" />

      {/* Content */}
      <div className="relative z-10 flex min-h-[460px] flex-col justify-end p-6 sm:min-h-[520px] sm:p-10 lg:aspect-[16/9] lg:max-h-[680px] lg:min-h-[560px] lg:p-14">
        <div className="max-w-2xl space-y-4 animate-slide-up">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge label="Trending Spotlight" tone="red" />
            <RatingBadge rating={movie.vote_average} size="md" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/55 px-2.5 py-1 text-xs font-medium text-zinc-200 backdrop-blur-md">
              <Calendar className="h-3.5 w-3.5 text-cinema-gold" />
              {year}
            </span>
          </div>

          <h1 className="font-heading text-3xl font-extrabold leading-[1.06] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.5rem]">
            {title}
          </h1>

          {genreLabels.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {genreLabels.map((label) => (
                <GenreBadge key={label} label={label} />
              ))}
            </div>
          )}

          {movie.overview && (
            <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-zinc-200/95 sm:text-base">
              {movie.overview}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to={`/movie/${movie.id}`}>
              <Button variant="primary" size="lg">
                <Info className="h-[18px] w-[18px]" />
                <span>View Details</span>
              </Button>
            </Link>

            <Button
              variant={saved ? 'gold' : 'secondary'}
              size="lg"
              onClick={() => toggleWatchlist(movie)}
            >
              <Bookmark
                className={`h-[18px] w-[18px] ${saved ? 'fill-zinc-950' : ''}`}
              />
              <span>{saved ? 'In Watchlist' : 'Add to Watchlist'}</span>
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                seen ? removeFromWatched(movie.id) : markAsWatched(movie)
              }
              className={
                seen
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'bg-black/35 backdrop-blur-md'
              }
            >
              {seen ? (
                <>
                  <Check className="h-[18px] w-[18px]" />
                  <span>Watched</span>
                </>
              ) : (
                <>
                  <Eye className="h-[18px] w-[18px]" />
                  <span>Mark Watched</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Carousel Indicators & Arrows */}
        {featured.length > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/[0.1] pt-5 lg:mt-10">
            <div className="flex items-center gap-2">
              {featured.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show featured movie ${idx + 1}: ${item.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-9 bg-cinema-red shadow-cinema-glow-red'
                      : 'w-2.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
              <span className="ml-2 hidden items-center gap-1.5 text-xs text-zinc-300 sm:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-cinema-gold" />
                {activeIndex + 1} / {featured.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured movie"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.15] bg-black/45 text-white backdrop-blur-md transition-colors hover:border-cinema-gold/60 hover:bg-black/75"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured movie"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.15] bg-black/45 text-white backdrop-blur-md transition-colors hover:border-cinema-gold/60 hover:bg-black/75"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default HeroBanner;
