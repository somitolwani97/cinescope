import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarDays,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { COUNTRY_MAP } from '../utils/constants';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import {
  addDaysIso,
  filterConfirmedUpcoming2027,
  filterMoviesByDateWindow,
  getReleaseCountdown,
  getTodayIso,
  groupMoviesByMonth,
} from '../utils/releaseUtils';
import { formatReleaseDate, getPosterUrl } from '../utils/formatters';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { RatingBadge, StatusBadge } from '../components/common/Badge';
import { CountrySelector } from '../components/common/CountrySelector';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { PosterFallback } from '../components/common/PosterFallback';
import { MovieGrid } from '../components/movie/MovieGrid';

const RELEASE_TABS = [
  { id: 'now_playing', label: 'Now Playing' },
  { id: 'recent', label: 'Recently Released' },
  { id: 'upcoming_2026', label: 'Upcoming 2026' },
  { id: 'upcoming_2027', label: 'Upcoming 2027' },
  { id: 'calendar_2027', label: '2027 Calendar' },
];

function CalendarMovieItem({ movie }) {
  const [imgError, setImgError] = useState(false);
  const poster = !imgError ? getPosterUrl(movie.poster_path, 'w185') : null;
  const countdown = getReleaseCountdown(movie.release_date);

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-cinema-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-cinema-gold/40"
    >
      <div className="h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-cinema-elevated">
        {poster ? (
          <img
            src={poster}
            alt={movie.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <PosterFallback title={movie.title} />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p className="line-clamp-1 font-heading text-sm font-semibold text-white transition-colors group-hover:text-cinema-gold">
          {movie.title}
        </p>
        <p className="text-xs font-medium text-zinc-300">
          {formatReleaseDate(movie.release_date)}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-cinema-gold/35 bg-cinema-gold/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
            Confirmed · Upcoming
          </span>
          {countdown && (
            <span className="rounded-full border border-cinema-red/35 bg-cinema-red-soft px-2 py-0.5 text-[10px] font-semibold text-red-200">
              {countdown}
            </span>
          )}
          {movie.vote_average > 0 && <RatingBadge rating={movie.vote_average} size="sm" />}
        </div>
      </div>
    </Link>
  );
}

export function ReleasesPage() {
  const { selectedRegion, setSelectedRegion } = useMovies();
  const [activeTab, setActiveTab] = useState('upcoming_2027');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const apiReady = isTmdbConfigured();
  const today = useMemo(() => getTodayIso(), []);
  const tomorrow = useMemo(() => addDaysIso(today, 1), [today]);
  const recentStart = useMemo(() => addDaysIso(today, -45), [today]);
  const country = COUNTRY_MAP[selectedRegion] || {
    code: selectedRegion,
    name: selectedRegion,
  };

  useEffect(() => {
    setPage(1);
  }, [activeTab, selectedRegion]);

  useEffect(() => {
    if (!apiReady) return undefined;
    const controller = new AbortController();
    const isFirstPage = page === 1;

    async function loadReleases() {
      if (isFirstPage) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      try {
        let fetched = [];
        let maxPages = 1;

        if (activeTab === 'now_playing') {
          const data = await tmdbService.getNowPlayingMovies(
            page,
            selectedRegion,
            { signal: controller.signal }
          );
          fetched = filterMoviesByDateWindow(
            data?.results || [],
            addDaysIso(today, -120),
            today
          );
          maxPages = Math.min(Number(data?.total_pages) || 1, 500);
        } else if (activeTab === 'recent') {
          const data = await tmdbService.discoverMovies(
            {
              region: selectedRegion,
              'release_date.gte': recentStart,
              'release_date.lte': today,
              with_release_type: '2|3',
              sort_by: 'popularity.desc',
              page,
            },
            { signal: controller.signal }
          );
          fetched = filterMoviesByDateWindow(
            data?.results || [],
            recentStart,
            today
          );
          maxPages = Math.min(Number(data?.total_pages) || 1, 500);
        } else if (activeTab === 'upcoming_2026') {
          if (tomorrow > '2026-12-31') {
            fetched = [];
            maxPages = 1;
          } else {
            const data = await tmdbService.discoverMovies(
              {
                region: selectedRegion,
                'primary_release_date.gte': tomorrow,
                'primary_release_date.lte': '2026-12-31',
                with_release_type: '2|3',
                sort_by: 'primary_release_date.asc',
                page,
              },
              { signal: controller.signal }
            );
            fetched = filterMoviesByDateWindow(
              data?.results || [],
              tomorrow,
              '2026-12-31'
            );
            maxPages = Math.min(Number(data?.total_pages) || 1, 500);
          }
        } else if (activeTab === 'upcoming_2027') {
          const data = await tmdbService.discoverMovies(
            {
              region: selectedRegion,
              'primary_release_date.gte': '2027-01-01',
              'primary_release_date.lte': '2027-12-31',
              sort_by: 'popularity.desc',
              page,
            },
            { signal: controller.signal }
          );
          fetched = filterConfirmedUpcoming2027(data?.results || []);
          maxPages = Math.min(Number(data?.total_pages) || 1, 500);
        } else if (activeTab === 'calendar_2027') {
          const requests = [1, 2, 3].map((p) =>
            tmdbService.discoverMovies(
              {
                region: selectedRegion,
                'primary_release_date.gte': '2027-01-01',
                'primary_release_date.lte': '2027-12-31',
                sort_by: 'popularity.desc',
                page: p,
              },
              { signal: controller.signal }
            )
          );
          const settled = await Promise.allSettled(requests);
          const combined = settled.flatMap((res) =>
            res.status === 'fulfilled' ? res.value?.results || [] : []
          );
          fetched = filterConfirmedUpcoming2027(combined);
          maxPages = 1;
        }

        if (controller.signal.aborted) return;

        setTotalPages(maxPages);
        setMovies((prev) => {
          if (isFirstPage) return fetched;
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...fetched.filter((m) => m?.id && !seen.has(m.id))];
        });
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to load release list.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    }

    loadReleases();
    return () => controller.abort();
  }, [apiReady, activeTab, selectedRegion, page, today, tomorrow, recentStart, reloadToken]);

  const calendarGroups = useMemo(() => {
    if (activeTab !== 'calendar_2027') return [];
    return groupMoviesByMonth(movies);
  }, [activeTab, movies]);

  const tabDescription = {
    now_playing: `Movies currently in theaters in ${country.name} (released on or before ${today}).`,
    recent: `Strict movie releases from ${recentStart} through ${today} in ${country.name}.`,
    upcoming_2026: `Confirmed movie releases remaining in 2026 (${tomorrow} to 2026-12-31).`,
    upcoming_2027: `Strictly confirmed movies dated 2027-01-01 through 2027-12-31 (no TV shows, no undated or production-only titles).`,
    calendar_2027: `Month-by-month 2027 theatrical calendar built exclusively from confirmed movie release dates.`,
  }[activeTab];

  return (
    <div className="cinema-container space-y-8 pb-12 pt-8 sm:pt-10">
      <div className="relative z-30 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge label="Strict Movie Dates" tone="red" className="mb-3" />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Releases &amp; 2027 Calendar
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
            Movies only — dynamic date filtering based on today ({today}) and
            regional release availability for{' '}
            <strong className="text-zinc-200">{country.name}</strong>.
          </p>
        </div>

        <CountrySelector
          label="Release Region"
          value={selectedRegion}
          onChange={setSelectedRegion}
          align="right"
          className="w-full sm:w-64"
        />
      </div>

      {/* Tabs */}
      <div className="glass-surface space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {RELEASE_TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative isolate rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'text-white'
                    : 'border border-white/[0.08] bg-white/[0.03] text-cinema-muted hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="releaseTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 z-0 rounded-full bg-cinema-red shadow-cinema-glow-red"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-black/25 px-3.5 py-2.5 text-xs text-cinema-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cinema-gold" />
          <p>{tabDescription}</p>
        </div>
      </div>

      {!apiReady && (
        <ErrorBanner
          variant="config"
          title="TMDB API key required"
          message="Add VITE_TMDB_API_KEY in .env to load live movie release schedules and the 2027 calendar."
        />
      )}

      {apiReady && error && (
        <ErrorBanner
          variant="error"
          title="Unable to load releases"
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

      {activeTab === 'calendar_2027' ? (
        isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-2xl border border-white/[0.06] skeleton-shimmer"
              />
            ))}
          </div>
        ) : calendarGroups.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No confirmed 2027 movies found"
            description={`No confirmed theatrical dates between 2027-01-01 and 2027-12-31 were returned for ${country.name}.`}
          />
        ) : (
          <div className="space-y-8">
            {calendarGroups.map((group) => (
              <section key={group.monthKey} className="space-y-4">
                <div className="flex items-center gap-3 border-b border-white/[0.08] pb-2.5">
                  <Calendar className="h-5 w-5 text-cinema-gold" />
                  <h2 className="font-heading text-xl font-bold text-white">
                    {group.label}
                  </h2>
                  <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                    {group.movies.length}{' '}
                    {group.movies.length === 1 ? 'movie' : 'movies'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                  {group.movies.map((movie) => (
                    <CalendarMovieItem key={movie.id} movie={movie} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )
      ) : (
        <>
          <MovieGrid
            movies={movies}
            isLoading={isLoading}
            showReleaseStatus
            showCountdown={
              activeTab === 'upcoming_2026' || activeTab === 'upcoming_2027'
            }
            showFullDate
            emptyContent={
              <EmptyState
                icon={CalendarDays}
                title="No confirmed movie releases in this window"
                description={`No strictly confirmed movies were found for this date range in ${country.name}.`}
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
        </>
      )}
    </div>
  );
}

export default ReleasesPage;
