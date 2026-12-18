import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Info, Loader2, RefreshCw } from 'lucide-react';
import { COUNTRY_MAP } from '../utils/constants';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { filterMoviesByDateWindow, getTodayIso } from '../utils/releaseUtils';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { CountrySelector } from '../components/common/CountrySelector';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { MovieGrid } from '../components/movie/MovieGrid';

const COUNTRY_TABS = [
  {
    id: 'popular',
    label: 'Popular in Region',
    mode: 'region',
    desc: 'Surfaces popular theatrical releases available in this country.',
  },
  {
    id: 'top_rated',
    label: 'Top Rated',
    mode: 'region',
    desc: 'Critically acclaimed movies filtered by regional availability.',
  },
  {
    id: 'upcoming',
    label: 'Upcoming',
    mode: 'region',
    desc: 'Confirmed future theatrical releases scheduled in this region.',
  },
  {
    id: 'origin',
    label: 'Originating From',
    mode: 'origin',
    desc: 'Shows movies produced in and originating from this country.',
  },
];

export function CountriesPage() {
  const { selectedRegion, setSelectedRegion } = useMovies();
  const [activeTab, setActiveTab] = useState('popular');
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const apiReady = isTmdbConfigured();
  const country = COUNTRY_MAP[selectedRegion] || {
    code: selectedRegion,
    name: selectedRegion,
  };
  const currentTab =
    COUNTRY_TABS.find((tab) => tab.id === activeTab) || COUNTRY_TABS[0];

  useEffect(() => {
    setPage(1);
  }, [selectedRegion, activeTab]);

  useEffect(() => {
    if (!apiReady) return undefined;
    const controller = new AbortController();
    const isFirstPage = page === 1;

    async function loadCountryMovies() {
      if (isFirstPage) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      try {
        let data;
        if (activeTab === 'popular') {
          data = await tmdbService.getPopularMovies(
            page,
            { signal: controller.signal },
            selectedRegion
          );
        } else if (activeTab === 'top_rated') {
          data = await tmdbService.getTopRatedMovies(
            page,
            { signal: controller.signal },
            selectedRegion
          );
        } else if (activeTab === 'upcoming') {
          data = await tmdbService.getUpcomingMovies(
            page,
            { signal: controller.signal },
            selectedRegion
          );
        } else {
          data = await tmdbService.discoverMovies(
            {
              with_origin_country: selectedRegion,
              sort_by: 'popularity.desc',
              page,
            },
            { signal: controller.signal }
          );
        }

        if (controller.signal.aborted) return;

        let results = Array.isArray(data?.results) ? data.results : [];
        if (activeTab === 'upcoming') {
          const today = getTodayIso();
          results = filterMoviesByDateWindow(results, today, '2099-12-31');
        }

        setTotalPages(Math.min(Number(data?.total_pages) || 1, 500));
        setMovies((prev) => {
          if (isFirstPage) return results;
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...results.filter((m) => m?.id && !seen.has(m.id))];
        });
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to load regional movies.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    }

    loadCountryMovies();
    return () => controller.abort();
  }, [apiReady, selectedRegion, activeTab, page, reloadToken]);

  return (
    <div className="cinema-container space-y-8 pb-12 pt-8 sm:pt-10">
      <div className="relative z-30 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge label="Country Discovery" tone="gold" className="mb-3" />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Explore by Country
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
            Browse movies releasing in <strong className="text-zinc-200">{country.name}</strong>{' '}
            or discover cinema originating directly from that country.
          </p>
        </div>

        <CountrySelector
          label="Selected Country"
          value={selectedRegion}
          onChange={setSelectedRegion}
          align="right"
          className="w-full sm:w-64"
        />
      </div>

      {/* Mode Tabs */}
      <div className="glass-surface space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {COUNTRY_TABS.map((tab) => {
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
                    layoutId="countryTabPill"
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
          <p>
            <strong className="text-zinc-200">
              {currentTab.mode === 'origin'
                ? 'Country of Origin (with_origin_country):'
                : 'Regional Release (region):'}
            </strong>{' '}
            {currentTab.desc} Regional theatrical availability is kept strictly
            separate from where a film was produced.
          </p>
        </div>
      </div>

      {!apiReady && (
        <ErrorBanner
          variant="config"
          title="TMDB API key required"
          message="Add VITE_TMDB_API_KEY in .env to browse country-specific movies."
        />
      )}

      {apiReady && error && (
        <ErrorBanner
          variant="error"
          title="Unable to load movies"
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
        showReleaseStatus={activeTab === 'upcoming'}
        showCountdown={activeTab === 'upcoming'}
        showFullDate={activeTab === 'upcoming'}
        emptyContent={
          <EmptyState
            icon={Globe}
            title={`No ${currentTab.label.toLowerCase()} movies found for ${country.name}`}
            description="Try switching to another tab or selecting a different country."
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

export default CountriesPage;
