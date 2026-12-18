import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, Search, Trash2, X } from 'lucide-react';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { useMovies } from '../hooks/useMovies';
import { useDebounce } from '../hooks/useDebounce';
import {
  formatRating,
  formatReleaseDate,
  formatRuntime,
  getPosterUrl,
  getReleaseYear,
} from '../utils/formatters';
import { MAX_COMPARE_MOVIES } from '../utils/constants';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { PosterFallback } from '../components/common/PosterFallback';

function formatMoney(value) {
  if (!value || value <= 0) return 'Not available';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function ComparePage() {
  const { compareList, toggleCompare, removeFromCompare, clearCompare } =
    useMovies();
  const apiReady = isTmdbConfigured();

  const [detailsMap, setDetailsMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const debouncedQuery = useDebounce(searchQuery, 300);

  // Fetch full details + credits for every movie in compareList
  useEffect(() => {
    if (!apiReady || compareList.length === 0) return undefined;
    const controller = new AbortController();

    async function hydrateDetails() {
      const missing = compareList.filter((m) => !detailsMap[m.id]);
      if (missing.length === 0) return;

      const settled = await Promise.allSettled(
        missing.map(async (movie) => {
          const [details, credits] = await Promise.all([
            tmdbService.getMovieDetails(movie.id, { signal: controller.signal }),
            tmdbService.getMovieCredits(movie.id, { signal: controller.signal }),
          ]);
          const directors = (credits?.crew || [])
            .filter((p) => p.job === 'Director')
            .map((p) => p.name)
            .slice(0, 2);
          return { id: movie.id, details, directors };
        })
      );

      if (controller.signal.aborted) return;

      setDetailsMap((prev) => {
        const next = { ...prev };
        settled.forEach((res) => {
          if (res.status === 'fulfilled') {
            next[res.value.id] = res.value;
          }
        });
        return next;
      });
    }

    hydrateDetails();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareList, apiReady]);

  // Search movies to add to compare
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!apiReady || !trimmed) {
      setSearchResults([]);
      return undefined;
    }

    const controller = new AbortController();
    tmdbService
      .searchMovies(trimmed, 1, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSearchResults((data?.results || []).slice(0, 5));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setSearchResults([]);
      });
    return () => controller.abort();
  }, [debouncedQuery, apiReady]);

  const enriched = useMemo(
    () =>
      compareList.map((movie) => ({
        base: movie,
        details: detailsMap[movie.id]?.details || movie,
        directors: detailsMap[movie.id]?.directors || [],
      })),
    [compareList, detailsMap]
  );

  const highestRating = Math.max(
    ...enriched.map((e) => Number(e.details?.vote_average) || 0),
    0
  );
  const longestRuntime = Math.max(
    ...enriched.map((e) => Number(e.details?.runtime) || 0),
    0
  );
  const highestRevenue = Math.max(
    ...enriched.map((e) => Number(e.details?.revenue) || 0),
    0
  );

  const rows = [
    {
      label: 'Rating',
      render: (e) => {
        const val = Number(e.details?.vote_average) || 0;
        const best = enriched.length > 1 && val > 0 && val === highestRating;
        return (
          <span className={best ? 'font-bold text-cinema-gold' : 'text-zinc-200'}>
            {formatRating(val)}{best ? ' ★ Best' : ''}
          </span>
        );
      },
    },
    {
      label: 'Vote Count',
      render: (e) =>
        e.details?.vote_count > 0
          ? e.details.vote_count.toLocaleString()
          : 'Not available',
    },
    {
      label: 'Release Date',
      render: (e) =>
        e.details?.release_date
          ? formatReleaseDate(e.details.release_date)
          : 'Not available',
    },
    {
      label: 'Status',
      render: (e) => e.details?.status || 'Not available',
    },
    {
      label: 'Runtime',
      render: (e) => {
        const val = Number(e.details?.runtime) || 0;
        const best = enriched.length > 1 && val > 0 && val === longestRuntime;
        return (
          <span className={best ? 'font-semibold text-cinema-gold' : ''}>
            {val > 0 ? formatRuntime(val) : 'Not available'}
            {best ? ' ★ Longest' : ''}
          </span>
        );
      },
    },
    {
      label: 'Director',
      render: (e) =>
        e.directors.length > 0 ? e.directors.join(', ') : 'Not available',
    },
    {
      label: 'Genres',
      render: (e) =>
        Array.isArray(e.details?.genres) && e.details.genres.length > 0
          ? e.details.genres.map((g) => g.name).join(', ')
          : 'Not available',
    },
    {
      label: 'Language',
      render: (e) =>
        e.details?.original_language
          ? e.details.original_language.toUpperCase()
          : 'Not available',
    },
    {
      label: 'Origin Countries',
      render: (e) =>
        Array.isArray(e.details?.production_countries) &&
        e.details.production_countries.length > 0
          ? e.details.production_countries.map((c) => c.name).join(', ')
          : 'Not available',
    },
    {
      label: 'Budget',
      render: (e) => formatMoney(e.details?.budget),
    },
    {
      label: 'Box Office Revenue',
      render: (e) => {
        const val = Number(e.details?.revenue) || 0;
        const best = enriched.length > 1 && val > 0 && val === highestRevenue;
        return (
          <span className={best ? 'font-semibold text-cinema-gold' : ''}>
            {formatMoney(val)}
            {best ? ' ★ Highest' : ''}
          </span>
        );
      },
    },
  ];

  return (
    <div className="cinema-container space-y-8 pb-12 pt-8 sm:pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge label="Side-by-Side" tone="gold" className="mb-3" />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Movie Comparison
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
            Compare up to {MAX_COMPARE_MOVIES} movies side-by-side across
            ratings, runtime, genres, release dates, crew, and box office.
          </p>
        </div>

        {compareList.length > 0 && (
          <Button variant="danger" size="sm" onClick={clearCompare}>
            <Trash2 className="h-4 w-4" />
            <span>Clear All</span>
          </Button>
        )}
      </div>

      {/* Quick Search Add */}
      {apiReady && compareList.length < MAX_COMPARE_MOVIES && (
        <section className="glass-surface relative z-30 rounded-2xl p-4 sm:p-5">
          <label
            htmlFor="compare-search"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle"
          >
            Add a Movie to Compare ({compareList.length} / {MAX_COMPARE_MOVIES})
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-subtle" />
            <input
              id="compare-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search movie title to add..."
              className="cinema-input pl-10"
            />
          </div>

          {searchResults.length > 0 && (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((movie) => {
                const already = compareList.some((m) => m.id === movie.id);
                const thumb = getPosterUrl(movie.poster_path, 'w185');
                return (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => {
                      toggleCompare(movie);
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/30 p-2 text-left text-xs transition-colors hover:border-cinema-gold/50 hover:bg-white/[0.06]"
                  >
                    <div className="h-12 w-8 shrink-0 overflow-hidden rounded bg-cinema-elevated">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={movie.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <PosterFallback title={movie.title} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-white">
                        {movie.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-cinema-muted">
                        {getReleaseYear(movie.release_date)} · ★{' '}
                        {formatRating(Number(movie.vote_average))}
                      </p>
                    </div>
                    <span className="shrink-0 pr-1 font-semibold text-cinema-gold">
                      {already ? 'Remove' : '+ Add'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {compareList.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="No movies selected for comparison"
          description="Use the Compare icon on any movie card, or search above to add up to 3 movies side-by-side."
          actionLabel="Explore Movies"
          actionTo="/explore"
        />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-white/[0.08] bg-cinema-surface/80">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="w-44 p-5 align-bottom text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
                  Attribute
                </th>
                {enriched.map(({ base, details }) => {
                  const poster = getPosterUrl(
                    details?.poster_path || base.poster_path,
                    'w342'
                  );
                  return (
                    <th key={base.id} className="p-5 align-top">
                      <div className="relative space-y-3">
                        <button
                          type="button"
                          onClick={() => removeFromCompare(base.id)}
                          aria-label={`Remove ${base.title} from compare`}
                          className="absolute right-0 top-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.15] bg-black/70 text-zinc-300 transition-colors hover:bg-red-500/80 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          to={`/movie/${base.id}`}
                          className="block w-28 overflow-hidden rounded-xl border border-white/[0.1] bg-cinema-elevated sm:w-32"
                        >
                          <div className="aspect-[2/3]">
                            {poster ? (
                              <img
                                src={poster}
                                alt={base.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <PosterFallback title={base.title} />
                            )}
                          </div>
                        </Link>
                        <Link
                          to={`/movie/${base.id}`}
                          className="block font-heading text-base font-bold text-white transition-colors hover:text-cinema-gold"
                        >
                          {details?.title || base.title}
                        </Link>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.label}
                  className="border-b border-white/[0.06] last:border-b-0"
                >
                  <td className="bg-white/[0.02] p-4 text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
                    {row.label}
                  </td>
                  {enriched.map((entry) => (
                    <td key={entry.base.id} className="p-4 text-sm text-zinc-200">
                      {row.render(entry)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ComparePage;
