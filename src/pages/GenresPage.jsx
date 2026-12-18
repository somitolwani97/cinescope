import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, RefreshCw, RotateCcw, Tags } from 'lucide-react';
import {
  MOVIE_GENRES,
  RATING_FILTERS,
  SORT_OPTIONS,
} from '../utils/constants';
import { getYearOptions } from '../utils/formatters';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { CountrySelector } from '../components/common/CountrySelector';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { MovieGrid } from '../components/movie/MovieGrid';

const YEARS = getYearOptions(1970);

export function GenresPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedGenre, setSelectedGenre] = useState(
    searchParams.get('genre') || String(MOVIE_GENRES[0].id)
  );
  const [country, setCountry] = useState(searchParams.get('country') || '');
  const [year, setYear] = useState(searchParams.get('year') || '');
  const [minRating, setMinRating] = useState(
    Number(searchParams.get('rating')) || 0
  );
  const [sortBy, setSortBy] = useState(
    searchParams.get('sort') || 'popularity.desc'
  );

  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const apiReady = isTmdbConfigured();
  const activeGenre =
    MOVIE_GENRES.find((g) => String(g.id) === String(selectedGenre)) ||
    MOVIE_GENRES[0];

  useEffect(() => {
    const next = new URLSearchParams();
    if (selectedGenre) next.set('genre', selectedGenre);
    if (country) next.set('country', country);
    if (year) next.set('year', year);
    if (minRating > 0) next.set('rating', String(minRating));
    if (sortBy !== 'popularity.desc') next.set('sort', sortBy);
    setSearchParams(next, { replace: true });
  }, [selectedGenre, country, year, minRating, sortBy, setSearchParams]);

  useEffect(() => {
    setPage(1);
  }, [selectedGenre, country, year, minRating, sortBy]);

  useEffect(() => {
    if (!apiReady) return undefined;
    const controller = new AbortController();
    const isFirstPage = page === 1;

    async function loadGenreMovies() {
      if (isFirstPage) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      try {
        const filters = {
          with_genres: selectedGenre,
          sort_by: sortBy,
          page,
        };
        if (country) filters.with_origin_country = country;
        if (year) filters.primary_release_year = year;
        if (minRating > 0) filters['vote_average.gte'] = minRating;
        if (sortBy === 'vote_average.desc' || minRating >= 7) {
          filters['vote_count.gte'] = 100;
        }

        const data = await tmdbService.discoverMovies(filters, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const results = Array.isArray(data?.results) ? data.results : [];
        setTotalPages(Math.min(Number(data?.total_pages) || 1, 500));
        setTotalResults(Number(data?.total_results) || results.length);
        setMovies((prev) => {
          if (isFirstPage) return results;
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...results.filter((m) => m?.id && !seen.has(m.id))];
        });
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to load genre movies.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    }

    loadGenreMovies();
    return () => controller.abort();
  }, [apiReady, selectedGenre, country, year, minRating, sortBy, page, reloadToken]);

  const handleReset = () => {
    setCountry('');
    setYear('');
    setMinRating(0);
    setSortBy('popularity.desc');
  };

  return (
    <div className="cinema-container space-y-8 pb-12 pt-8 sm:pt-10">
      <div>
        <StatusBadge label="Genre Explorer" tone="gold" className="mb-3" />
        <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Browse by Genre
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
          Explore all 18 movie genres and combine Genre + Country +
          Year + Rating with sorting and pagination.
        </p>
      </div>

      {/* 18 Genre Chips Grid */}
      <section aria-label="Select genre" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {MOVIE_GENRES.map((genre) => {
          const active = String(genre.id) === String(selectedGenre);
          return (
            <button
              key={genre.id}
              type="button"
              onClick={() => setSelectedGenre(String(genre.id))}
              className={`relative overflow-hidden rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 ${
                active
                  ? 'border-cinema-gold/60 bg-gradient-to-br from-cinema-red/25 via-cinema-elevated to-cinema-gold/15 text-white shadow-cinema-glow-gold'
                  : 'border-white/[0.08] bg-cinema-card text-zinc-300 hover:border-white/[0.2] hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="genreActiveBar"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-cinema-red to-cinema-gold"
                />
              )}
              <p className="font-heading text-xs font-bold sm:text-sm">
                {genre.name}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[10px] text-cinema-muted">
                {genre.desc}
              </p>
            </button>
          );
        })}
      </section>

      {/* Combined Filters Toolbar */}
      <section className="glass-surface relative z-30 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <CountrySelector
            label="Country of Origin"
            value={country}
            onChange={setCountry}
            includeAll
            allLabel="All Countries"
          />

          <div>
            <label
              htmlFor="genre-year"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
            >
              Release Year
            </label>
            <select
              id="genre-year"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="cinema-input"
            >
              <option value="">Any Year</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="genre-rating"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
            >
              Min Rating
            </label>
            <select
              id="genre-rating"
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

          <div>
            <label
              htmlFor="genre-sort"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
            >
              Sort By
            </label>
            <select
              id="genre-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="cinema-input"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5 text-xs text-cinema-muted">
          <span>
            <strong className="text-cinema-gold">{activeGenre.name}</strong> · Showing{' '}
            <strong className="text-zinc-200">{movies.length}</strong> of{' '}
            <strong className="text-zinc-200">{totalResults.toLocaleString()}</strong> movies
          </span>

          {(country || year || minRating > 0 || sortBy !== 'popularity.desc') && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 font-medium text-cinema-gold hover:text-cinema-gold-hover"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Extra Filters</span>
            </button>
          )}
        </div>
      </section>

      {!apiReady && (
        <ErrorBanner
          variant="config"
          title="TMDB API key required"
          message="Add VITE_TMDB_API_KEY in .env to browse genres with live TMDB data."
        />
      )}

      {apiReady && error && (
        <ErrorBanner
          variant="error"
          title="Unable to load genre movies"
          message={error}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setReloadToken((prev) => prev + 1)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </Button>
          }
        />
      )}

      <MovieGrid
        movies={movies}
        isLoading={isLoading}
        emptyContent={
          <EmptyState
            icon={Tags}
            title={`No ${activeGenre.name} movies match these filters`}
            description="Try removing the country, year, or rating filter to broaden your results."
            actionLabel="Reset Extra Filters"
            onAction={handleReset}
          />
        }
      />

      {apiReady && page < totalPages && !isLoading && movies.length > 0 && (
        <div className="flex justify-center pt-2">
          <Button
            variant="secondary"
            size="lg"
            disabled={isLoadingMore}
            onClick={() => setPage((prev) => prev + 1)}
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="h-[18px] w-[18px] animate-spin text-cinema-gold" />
                <span>Loading more…</span>
              </>
            ) : (
              <span>
                Load More Movies ({page} / {totalPages})
              </span>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

export default GenresPage;
