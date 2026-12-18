import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Eye,
  Info,
  Loader2,
  Shuffle,
} from 'lucide-react';
import { MOVIE_GENRES, RATING_FILTERS } from '../utils/constants';
import {
  formatReleaseDate,
  getBackdropUrl,
  getPosterUrl,
} from '../utils/formatters';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { GenreBadge, RatingBadge, StatusBadge } from '../components/common/Badge';
import { CountrySelector } from '../components/common/CountrySelector';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { PosterFallback } from '../components/common/PosterFallback';

export function RandomPickerPage() {
  const {
    watchlist,
    genreLookup,
    isInWatchlist,
    isWatched,
    toggleWatchlist,
    markAsWatched,
    removeFromWatched,
  } = useMovies();
  const apiReady = isTmdbConfigured();

  const [source, setSource] = useState('tmdb'); // 'tmdb' | 'watchlist'
  const [genre, setGenre] = useState('');
  const [country, setCountry] = useState('');
  const [minRating, setMinRating] = useState(7);
  const [pickedMovie, setPickedMovie] = useState(null);
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState(null);

  const handlePick = async () => {
    setError(null);
    setIsPicking(true);

    try {
      if (source === 'watchlist') {
        if (watchlist.length === 0) {
          setError('Your Watchlist is empty. Switch to Discovery or save some movies first.');
          setPickedMovie(null);
          return;
        }
        const candidates = watchlist.filter((m) => m.id !== pickedMovie?.id);
        const pool = candidates.length > 0 ? candidates : watchlist;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        setPickedMovie(chosen);
        return;
      }

      if (!apiReady) {
        setError('Add VITE_TMDB_API_KEY in .env to spin the TMDB Random Movie Picker.');
        return;
      }

      const filters = {
        sort_by: 'popularity.desc',
        'vote_count.gte': 120,
        page: 1,
      };
      if (genre) filters.with_genres = genre;
      if (country) filters.with_origin_country = country;
      if (minRating > 0) filters['vote_average.gte'] = minRating;

      const firstPage = await tmdbService.discoverMovies(filters);
      const totalPages = Math.min(Number(firstPage?.total_pages) || 1, 10);
      const randomPage =
        totalPages > 1 ? Math.floor(Math.random() * totalPages) + 1 : 1;

      const targetData =
        randomPage === 1
          ? firstPage
          : await tmdbService.discoverMovies({ ...filters, page: randomPage });

      const results = (targetData?.results || []).filter(
        (m) => m?.id && m.id !== pickedMovie?.id
      );

      if (results.length === 0) {
        setError('No movies matched those picker filters. Try lowering the rating or clearing genre/country.');
        return;
      }

      const chosen = results[Math.floor(Math.random() * results.length)];
      setPickedMovie(chosen);
    } catch (err) {
      setError(err?.message || 'Unable to pick a random movie.');
    } finally {
      setIsPicking(false);
    }
  };

  const backdropUrl = pickedMovie
    ? getBackdropUrl(pickedMovie.backdrop_path || pickedMovie.poster_path, 'w1280')
    : null;
  const posterUrl = pickedMovie
    ? getPosterUrl(pickedMovie.poster_path, 'w500')
    : null;
  const saved = pickedMovie ? isInWatchlist(pickedMovie.id) : false;
  const seen = pickedMovie ? isWatched(pickedMovie.id) : false;
  const genres = pickedMovie
    ? (pickedMovie.genre_ids || [])
        .map((id) => genreLookup[id])
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <div className="cinema-container space-y-8 pb-12 pt-8 sm:pt-10">
      <div>
        <StatusBadge label="Movie Roulette" tone="gold" className="mb-3" />
        <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Random Movie Picker
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
          Can&apos;t decide what to watch tonight? Let CineScope pick a movie
          matching your mood from the full catalog or directly from your Watchlist.
        </p>
      </div>

      {/* Picker Controls */}
      <section className="glass-surface relative z-30 space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSource('tmdb')}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              source === 'tmdb'
                ? 'bg-cinema-red text-white shadow-cinema-glow-red'
                : 'border border-white/[0.1] bg-white/[0.04] text-cinema-muted hover:text-white'
            }`}
          >
            From Movie Catalog
          </button>
          <button
            type="button"
            onClick={() => setSource('watchlist')}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              source === 'watchlist'
                ? 'bg-cinema-red text-white shadow-cinema-glow-red'
                : 'border border-white/[0.1] bg-white/[0.04] text-cinema-muted hover:text-white'
            }`}
          >
            From My Watchlist ({watchlist.length})
          </button>
        </div>

        {source === 'tmdb' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="picker-genre"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Genre
              </label>
              <select
                id="picker-genre"
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
                className="cinema-input"
              >
                <option value="">Any Genre</option>
                {MOVIE_GENRES.map((g) => (
                  <option key={g.id} value={String(g.id)}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <CountrySelector
              label="Origin Country"
              value={country}
              onChange={setCountry}
              includeAll
              allLabel="Any Country"
            />

            <div>
              <label
                htmlFor="picker-rating"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Minimum Rating
              </label>
              <select
                id="picker-rating"
                value={minRating}
                onChange={(event) => setMinRating(Number(event.target.value))}
                className="cinema-input"
              >
                {RATING_FILTERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div>
          <Button
            variant="gold"
            size="lg"
            disabled={isPicking}
            onClick={handlePick}
          >
            {isPicking ? (
              <>
                <Loader2 className="h-[18px] w-[18px] animate-spin" />
                <span>Picking…</span>
              </>
            ) : (
              <>
                <Shuffle className="h-[18px] w-[18px]" />
                <span>{pickedMovie ? 'Pick Another Movie' : 'Pick a Movie'}</span>
              </>
            )}
          </Button>
        </div>
      </section>

      {error && (
        <ErrorBanner
          variant="error"
          title="Could not pick a movie"
          message={error}
        />
      )}

      {/* Spotlight Reveal */}
      <AnimatePresence mode="wait">
        {pickedMovie && (
          <motion.section
            key={pickedMovie.id}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-3xl border border-cinema-gold/30 bg-cinema-surface shadow-cinema-card"
          >
            {backdropUrl && (
              <img
                src={backdropUrl}
                alt={pickedMovie.title}
                className="absolute inset-0 h-full w-full object-cover object-top opacity-45"
              />
            )}
            <div className="absolute inset-0 bg-hero-vignette" aria-hidden="true" />
            <div className="absolute inset-0 bg-hero-bottom" aria-hidden="true" />

            <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-center">
              <div className="aspect-[2/3] w-44 shrink-0 overflow-hidden rounded-2xl border border-white/[0.15] bg-cinema-elevated shadow-2xl sm:w-52">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={pickedMovie.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <PosterFallback title={pickedMovie.title} />
                )}
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge label="Tonight's Pick" tone="gold" />
                  <RatingBadge rating={pickedMovie.vote_average} size="md" />
                </div>

                <h2 className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
                  {pickedMovie.title}
                </h2>

                <p className="text-xs font-medium text-zinc-300 sm:text-sm">
                  {pickedMovie.release_date
                    ? formatReleaseDate(pickedMovie.release_date)
                    : 'Release date unknown'}
                </p>

                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {genres.map((label) => (
                      <GenreBadge key={label} label={label} />
                    ))}
                  </div>
                )}

                <p className="max-w-2xl text-sm leading-relaxed text-zinc-200 sm:text-base">
                  {pickedMovie.overview || 'No synopsis available.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link to={`/movie/${pickedMovie.id}`}>
                    <Button variant="primary">
                      <Info className="h-4 w-4" />
                      <span>View Details</span>
                    </Button>
                  </Link>

                  <Button
                    variant={saved ? 'gold' : 'secondary'}
                    onClick={() => toggleWatchlist(pickedMovie)}
                  >
                    <Bookmark
                      className={`h-4 w-4 ${saved ? 'fill-zinc-950' : ''}`}
                    />
                    <span>{saved ? 'In Watchlist' : 'Add to Watchlist'}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() =>
                      seen
                        ? removeFromWatched(pickedMovie.id)
                        : markAsWatched(pickedMovie)
                    }
                    className={
                      seen
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                        : 'bg-black/35'
                    }
                  >
                    {seen ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Watched</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        <span>Mark Watched</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

export default RandomPickerPage;
