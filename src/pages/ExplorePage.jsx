import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { RATING_FILTERS, SORT_OPTIONS } from '../utils/constants';
import { getReleaseYear, getYearOptions } from '../utils/formatters';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { useDebounce } from '../hooks/useDebounce';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { CountrySelector } from '../components/common/CountrySelector';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { StatusBadge } from '../components/common/Badge';
import { MovieGrid } from '../components/movie/MovieGrid';

const YEARS = getYearOptions(1970);

function applyClientFilters(movies, { genreId, year, minRating, sortBy }) {
  let result = [...movies];

  if (genreId) {
    const numericGenre = Number(genreId);
    result = result.filter(
      (movie) =>
        Array.isArray(movie.genre_ids) && movie.genre_ids.includes(numericGenre)
    );
  }

  if (year) {
    result = result.filter((movie) => getReleaseYear(movie.release_date) === year);
  }

  if (minRating > 0) {
    result = result.filter((movie) => Number(movie.vote_average) >= minRating);
  }

  switch (sortBy) {
    case 'vote_average.desc':
      result.sort(
        (a, b) => (Number(b.vote_average) || 0) - (Number(a.vote_average) || 0)
      );
      break;
    case 'primary_release_date.desc':
      result.sort((a, b) =>
        String(b.release_date || '').localeCompare(String(a.release_date || ''))
      );
      break;
    case 'primary_release_date.asc':
      result.sort((a, b) =>
        String(a.release_date || '').localeCompare(String(b.release_date || ''))
      );
      break;
    case 'popularity.desc':
    default:
      result.sort(
        (a, b) => (Number(b.popularity) || 0) - (Number(a.popularity) || 0)
      );
      break;
  }

  return result;
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { registerGenres } = useMovies();
  const apiReady = isTmdbConfigured();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedGenre, setSelectedGenre] = useState(
    searchParams.get('genre') || ''
  );
  const [selectedCountry, setSelectedCountry] = useState(
    searchParams.get('country') || ''
  );
  const [selectedYear, setSelectedYear] = useState(
    searchParams.get('year') || ''
  );
  const [minRating, setMinRating] = useState(
    Number(searchParams.get('rating')) || 0
  );
  const [sortBy, setSortBy] = useState(
    searchParams.get('sort') || 'popularity.desc'
  );
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const [genres, setGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const debouncedQuery = useDebounce(query, 350);
  const lastWrittenSearchRef = useRef(searchParams.toString());

  // Sync URL query params into local state on external navigation (e.g. Navbar search, Genre links)
  useEffect(() => {
    const currentString = searchParams.toString();
    if (currentString === lastWrittenSearchRef.current) return;
    lastWrittenSearchRef.current = currentString;

    const urlQuery = searchParams.get('q') || '';
    const urlGenre = searchParams.get('genre') || '';
    const urlCountry = searchParams.get('country') || '';
    const urlYear = searchParams.get('year') || '';
    const urlRating = Number(searchParams.get('rating')) || 0;
    const urlSort = searchParams.get('sort') || 'popularity.desc';

    setQuery(urlQuery);
    setSelectedGenre(urlGenre);
    setSelectedCountry(urlCountry);
    setSelectedYear(urlYear);
    setMinRating(urlRating);
    setSortBy(urlSort);
  }, [searchParams]);

  // Keep URL query synchronized with active filter state
  useEffect(() => {
    const trimmedQuery = query.trim();
    const trimmedDebounced = debouncedQuery.trim();
    // Wait for debounce to settle before syncing a non-empty search change
    if (trimmedQuery !== '' && trimmedQuery !== trimmedDebounced) return;

    const nextParams = new URLSearchParams();
    if (trimmedQuery) nextParams.set('q', trimmedQuery);
    if (selectedGenre) nextParams.set('genre', selectedGenre);
    if (selectedCountry) nextParams.set('country', selectedCountry);
    if (selectedYear) nextParams.set('year', selectedYear);
    if (minRating > 0) nextParams.set('rating', String(minRating));
    if (sortBy && sortBy !== 'popularity.desc') nextParams.set('sort', sortBy);

    const currentString = searchParams.toString();
    const nextString = nextParams.toString();
    if (currentString !== nextString) {
      lastWrittenSearchRef.current = nextString;
      setSearchParams(nextParams, { replace: true });
    }
  }, [
    query,
    debouncedQuery,
    selectedGenre,
    selectedCountry,
    selectedYear,
    minRating,
    sortBy,
    searchParams,
    setSearchParams,
  ]);

  // Load TMDB genre list
  useEffect(() => {
    if (!apiReady) return undefined;
    const controller = new AbortController();

    tmdbService
      .getGenres({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data?.genres)) {
          setGenres(data.genres);
          registerGenres(data.genres);
        }
      })
      .catch(() => {
        // Non-blocking: main grid displays any API errors.
      });

    return () => controller.abort();
  }, [apiReady, registerGenres]);

  // Reset pagination when filters/query change
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, selectedGenre, selectedCountry, selectedYear, minRating, sortBy]);

  // Fetch movies from /search/movie or /discover/movie
  useEffect(() => {
    if (!apiReady) {
      setMovies([]);
      setTotalPages(1);
      setTotalResults(0);
      setIsLoading(false);
      setIsLoadingMore(false);
      setError(null);
      return undefined;
    }

    const controller = new AbortController();
    const trimmedQuery = debouncedQuery.trim();
    const isFirstPage = page === 1;

    async function fetchMovies() {
      if (isFirstPage) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      try {
        let data;
        if (trimmedQuery) {
          data = await tmdbService.searchMovies(trimmedQuery, page, {
            signal: controller.signal,
          });
        } else {
          const discoverFilters = {
            page,
            sort_by: sortBy,
          };
          if (selectedGenre) discoverFilters.with_genres = selectedGenre;
          if (selectedCountry)
            discoverFilters.with_origin_country = selectedCountry;
          if (selectedYear) discoverFilters.primary_release_year = selectedYear;
          if (minRating > 0) discoverFilters['vote_average.gte'] = minRating;
          if (sortBy === 'vote_average.desc' || minRating >= 7) {
            discoverFilters['vote_count.gte'] = 100;
          }

          data = await tmdbService.discoverMovies(discoverFilters, {
            signal: controller.signal,
          });
        }

        if (controller.signal.aborted) return;

        const results = Array.isArray(data?.results) ? data.results : [];
        setTotalPages(Math.min(Number(data?.total_pages) || 1, 500));
        setTotalResults(Number(data?.total_results) || results.length);

        setMovies((prev) => {
          if (isFirstPage) return results;
          const seen = new Set(prev.map((m) => m.id));
          const uniqueNext = results.filter((m) => m?.id && !seen.has(m.id));
          return [...prev, ...uniqueNext];
        });
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to load movies from TMDB.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    }

    fetchMovies();
    return () => controller.abort();
  }, [
    apiReady,
    debouncedQuery,
    selectedGenre,
    selectedCountry,
    selectedYear,
    minRating,
    sortBy,
    page,
    reloadToken,
  ]);

  const displayedMovies = useMemo(() => {
    if (!debouncedQuery.trim()) return movies;
    return applyClientFilters(movies, {
      genreId: selectedGenre,
      year: selectedYear,
      minRating,
      sortBy,
    });
  }, [movies, debouncedQuery, selectedGenre, selectedYear, minRating, sortBy]);

  const hasActiveFilters = Boolean(
    query.trim() ||
      selectedGenre ||
      selectedCountry ||
      selectedYear ||
      minRating > 0 ||
      sortBy !== 'popularity.desc'
  );

  const canLoadMore = apiReady && page < totalPages && !isLoading;

  const handleResetFilters = () => {
    setQuery('');
    setSelectedGenre('');
    setSelectedCountry('');
    setSelectedYear('');
    setMinRating(0);
    setSortBy('popularity.desc');
    setPage(1);
    lastWrittenSearchRef.current = '';
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="cinema-container space-y-8 pb-10 pt-8 sm:pt-10">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge label="Discovery Engine" tone="red" className="mb-3" />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Explore Movies
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
            Search the global catalog and refine by genre, release year, minimum
            rating, and sort order.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowFiltersMobile((prev) => !prev)}
          className="self-start lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 text-cinema-gold" />
          <span>{showFiltersMobile ? 'Hide Filters' : 'Show Filters'}</span>
        </Button>
      </div>

      {/* Filter Toolbar */}
      <section
        aria-label="Movie filters"
        className="glass-surface relative z-30 rounded-2xl p-4 sm:p-5"
      >
        <div className="space-y-4">
          {/* Row 1: Search + Genre + Origin Country */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <label
                htmlFor="explore-search"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Search Title
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-subtle"
                  aria-hidden="true"
                />
                <input
                  id="explore-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by movie title..."
                  className="cinema-input pl-10"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="explore-genre"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Genre
              </label>
              <select
                id="explore-genre"
                value={selectedGenre}
                onChange={(event) => setSelectedGenre(event.target.value)}
                className="cinema-input"
              >
                <option value="">All Genres</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={String(genre.id)}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <CountrySelector
                label="Country of Origin"
                value={selectedCountry}
                onChange={setSelectedCountry}
                includeAll
                allLabel="All Countries"
              />
            </div>
          </div>

          {/* Row 2: Year + Min Rating + Sort By (collapsible on mobile) */}
          <div
            className={`${
              showFiltersMobile ? 'grid' : 'hidden'
            } grid-cols-1 gap-4 sm:grid-cols-3 lg:grid`}
          >
            <div>
              <label
                htmlFor="explore-year"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Release Year
              </label>
              <select
                id="explore-year"
                value={selectedYear}
                onChange={(event) => setSelectedYear(event.target.value)}
                className="cinema-input"
              >
                <option value="">Any Year</option>
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="explore-rating"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Min Rating
              </label>
              <select
                id="explore-rating"
                value={minRating}
                onChange={(event) => setMinRating(Number(event.target.value))}
                className="cinema-input"
              >
                {RATING_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="explore-sort"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
              >
                Sort By
              </label>
              <select
                id="explore-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="cinema-input"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Status / Reset bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 text-xs text-cinema-muted">
          <div className="flex flex-wrap items-center gap-2">
            {!apiReady ? (
              <span>Add VITE_TMDB_API_KEY in .env to enable live discovery</span>
            ) : isLoading ? (
              <span>Fetching movies…</span>
            ) : debouncedQuery.trim() ? (
              <span>
                Showing <strong className="text-zinc-200">{displayedMovies.length}</strong>{' '}
                matching {displayedMovies.length === 1 ? 'result' : 'results'} for{' '}
                <strong className="text-cinema-gold">&ldquo;{debouncedQuery.trim()}&rdquo;</strong>
              </span>
            ) : (
              <span>
                Showing <strong className="text-zinc-200">{displayedMovies.length}</strong>{' '}
                of{' '}
                <strong className="text-zinc-200">
                  {totalResults.toLocaleString()}
                </strong>{' '}
                movies
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-cinema-gold transition-colors hover:text-cinema-gold-hover"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* API Error or Setup Notice */}
      {!apiReady && (
        <ErrorBanner
          variant="config"
          title="TMDB API key missing"
          message="Copy .env.example to .env and set VITE_TMDB_API_KEY, then restart Vite to enable live search, genre lists, multi-filter discovery, and pagination."
          action={
            <Link to="/about">
              <Button variant="outline" size="sm">
                Setup Guide
              </Button>
            </Link>
          }
        />
      )}

      {apiReady && error && (
        <ErrorBanner
          variant="error"
          title="Could not load Explore results"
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

      {/* Responsive Movie Grid */}
      <MovieGrid
        movies={displayedMovies}
        isLoading={isLoading}
        skeletonCount={10}
        emptyContent={
          !apiReady ? (
            <EmptyState
              icon={Sparkles}
              title="Ready for Live TMDB Results"
              description="Configure VITE_TMDB_API_KEY in your .env file to browse thousands of movies, filter by genre/year/rating, and search in real time."
              actionLabel="Setup Instructions"
              actionTo="/about"
              secondaryActionLabel="View Watchlist"
              secondaryActionTo="/watchlist"
            />
          ) : error ? null : (
            <EmptyState
              icon={Search}
              title="No movies match your filters"
              description="Try loosening your rating threshold, choosing another release year, or clearing your search query."
              actionLabel="Reset Filters"
              onAction={handleResetFilters}
            />
          )
        }
      />

      {/* Load More Pagination */}
      {canLoadMore && displayedMovies.length > 0 && (
        <div className="flex flex-col items-center gap-2 pt-2">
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

export default ExplorePage;
