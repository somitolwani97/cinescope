import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Compass,
  Film,
  Globe,
  Heart,
  RefreshCw,
  Scale,
  Shuffle,
  Sparkles,
  Tags,
  TrendingUp,
} from 'lucide-react';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { useMovies } from '../hooks/useMovies';
import { useRecommendations } from '../hooks/useRecommendations';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { HeroSkeleton } from '../components/common/Skeletons';
import { HeroBanner } from '../components/movie/HeroBanner';
import { MovieRow } from '../components/movie/MovieRow';

export function HomePage() {
  const { recentlyViewed, watched, watchlist, registerGenres } = useMovies();
  const apiReady = isTmdbConfigured();

  const [sections, setSections] = useState({
    trending: [],
    popular: [],
    topRated: [],
    upcoming: [],
  });
  const [isLoading, setIsLoading] = useState(apiReady);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!apiReady) {
      setIsLoading(false);
      setError(null);
      return undefined;
    }

    const controller = new AbortController();

    async function loadHomeData() {
      setIsLoading(true);
      setError(null);

      try {
        const [trendingRes, popularRes, topRatedRes, upcomingRes, genresRes] =
          await Promise.allSettled([
            tmdbService.getTrendingMovies(1, { signal: controller.signal }),
            tmdbService.getPopularMovies(1, { signal: controller.signal }),
            tmdbService.getTopRatedMovies(1, { signal: controller.signal }),
            tmdbService.getUpcomingMovies(1, { signal: controller.signal }),
            tmdbService.getGenres({ signal: controller.signal }),
          ]);

        if (controller.signal.aborted) return;

        if (
          genresRes.status === 'fulfilled' &&
          Array.isArray(genresRes.value?.genres)
        ) {
          registerGenres(genresRes.value.genres);
        }

        const nextSections = {
          trending:
            trendingRes.status === 'fulfilled'
              ? trendingRes.value?.results || []
              : [],
          popular:
            popularRes.status === 'fulfilled'
              ? popularRes.value?.results || []
              : [],
          topRated:
            topRatedRes.status === 'fulfilled'
              ? topRatedRes.value?.results || []
              : [],
          upcoming:
            upcomingRes.status === 'fulfilled'
              ? upcomingRes.value?.results || []
              : [],
        };

        setSections(nextSections);

        const allFailed =
          trendingRes.status === 'rejected' &&
          popularRes.status === 'rejected' &&
          topRatedRes.status === 'rejected' &&
          upcomingRes.status === 'rejected';

        if (allFailed) {
          const reason =
            trendingRes.reason ||
            popularRes.reason ||
            topRatedRes.reason ||
            upcomingRes.reason;
          setError(
            reason?.message ||
              'Failed to load movies from TMDB. Please try again.'
          );
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(
            err?.message || 'Unexpected error while loading Home feed.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadHomeData();
    return () => controller.abort();
  }, [apiReady, registerGenres, reloadToken]);

  const {
    recommendations,
    basisGenres,
    isPersonalized,
    isLoading: recLoading,
    error: recError,
    retry: retryRecs,
  } = useRecommendations({
    trendingFallback: sections.trending,
    popularFallback: sections.popular,
    enabled: apiReady && !error,
    limit: 16,
  });

  const recSubtitle = isPersonalized
    ? `Tailored from your top watched genres: ${basisGenres
        .map((g) => g.name)
        .join(', ')}.`
    : 'Trending & popular picks ranked by rating. Mark movies watched to personalize this row.';

  return (
    <div className="cinema-container space-y-12 pb-8 pt-6 sm:space-y-16 sm:pt-8">
      {/* Hero Banner */}
      {!apiReady ? (
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-cinema-surface shadow-cinema-card">
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_78%_28%,rgba(229,9,20,0.22),transparent_60%),radial-gradient(ellipse_60%_70%_at_20%_85%,rgba(229,169,60,0.16),transparent_62%),linear-gradient(125deg,#171720_0%,#0e0e13_50%,#09090b_100%)]"
            aria-hidden="true"
          />
          <div
            className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cinema-red/15 blur-3xl animate-pulse-soft"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-cinema-gold/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-6 sm:min-h-[470px] sm:p-10 lg:min-h-[510px] lg:flex-row lg:items-end lg:justify-between lg:p-14">
            <div className="max-w-2xl space-y-5 animate-slide-up">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge label="TMDB Key Required" tone="gold" />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-0.5 text-[11px] font-medium text-zinc-300">
                  <Sparkles className="h-3 w-3 text-cinema-gold" />
                  Live API Ready
                </span>
              </div>

              <h1 className="font-heading text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
                Cinema, curated for{' '}
                <span className="text-gradient-cinema">your exact taste.</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                CineScope is complete and ready for live TMDB data. Copy{' '}
                <code className="rounded bg-white/[0.1] px-1.5 py-0.5 text-cinema-gold">
                  .env.example
                </code>{' '}
                to{' '}
                <code className="rounded bg-white/[0.1] px-1.5 py-0.5 text-cinema-gold">
                  .env
                </code>
                , add your free{' '}
                <code className="rounded bg-white/[0.1] px-1.5 py-0.5 text-cinema-gold">
                  VITE_TMDB_API_KEY
                </code>
                , and restart Vite to load real movies, backdrops, casts, and
                recommendations.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/explore">
                  <Button variant="primary" size="lg">
                    <Compass className="h-[18px] w-[18px]" />
                    <span>Explore Catalog</span>
                  </Button>
                </Link>
                <Link to="/about">
                  <Button variant="secondary" size="lg">
                    <TrendingUp className="h-[18px] w-[18px] text-cinema-gold" />
                    <span>Setup Guide</span>
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-8 grid w-full max-w-sm grid-cols-3 gap-3 rounded-2xl border border-white/[0.1] bg-black/45 p-4 backdrop-blur-xl lg:mt-0">
              <div className="text-center">
                <p className="font-heading text-2xl font-bold text-white">
                  {watchlist.length}
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-wider text-cinema-muted">
                  Watchlist
                </p>
              </div>
              <div className="border-x border-white/[0.08] text-center">
                <p className="font-heading text-2xl font-bold text-cinema-gold">
                  {watched.length}
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-wider text-cinema-muted">
                  Watched
                </p>
              </div>
              <div className="text-center">
                <p className="font-heading text-2xl font-bold text-white">
                  {recentlyViewed.length}
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-wider text-cinema-muted">
                  Recent
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : isLoading ? (
        <HeroSkeleton />
      ) : sections.trending.length > 0 ? (
        <HeroBanner movies={sections.trending} />
      ) : sections.popular.length > 0 ? (
        <HeroBanner movies={sections.popular} />
      ) : null}

      {/* API Error Banner */}
      {apiReady && error && (
        <ErrorBanner
          variant="error"
          title="Unable to load live movies from TMDB"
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

      {/* Missing API Key Banner */}
      {!apiReady && (
        <ErrorBanner
          variant="config"
          title="Configure VITE_TMDB_API_KEY to activate live TMDB feeds"
          message="No static dummy movie data is used. Once your TMDB v3 API key is added to .env and the server restarts, Trending, Popular, Top Rated, Upcoming, and Personalized Recommendations load automatically."
          action={
            <Link to="/watchlist">
              <Button variant="outline" size="sm">
                <Film className="h-3.5 w-3.5 text-cinema-gold" />
                <span>Watchlist ({watchlist.length})</span>
              </Button>
            </Link>
          }
        />
      )}

      {/* Quick Discovery Hub */}
      <section aria-label="Quick discovery links" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { to: '/countries', icon: Globe, label: 'By Country', desc: 'IN, US, KR, JP & more', tone: 'text-cinema-gold' },
          { to: '/releases', icon: CalendarDays, label: '2027 Calendar', desc: 'Strict release dates', tone: 'text-cinema-red' },
          { to: '/genres', icon: Tags, label: 'Genre Explorer', desc: '18 movie genres', tone: 'text-cinema-gold' },
          { to: '/compare', icon: Scale, label: 'Compare', desc: 'Side-by-side specs', tone: 'text-zinc-200' },
          { to: '/picker', icon: Shuffle, label: 'Random Picker', desc: 'Pick tonight’s film', tone: 'text-cinema-gold' },
          { to: '/favorites', icon: Heart, label: 'Favorites', desc: 'All-time top picks', tone: 'text-cinema-red' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col gap-1.5 rounded-2xl border border-white/[0.08] bg-cinema-surface/80 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-cinema-gold/40 hover:bg-cinema-elevated/90"
            >
              <Icon className={`h-5 w-5 ${item.tone} transition-transform group-hover:scale-110`} />
              <span className="font-heading text-sm font-semibold text-white">
                {item.label}
              </span>
              <span className="text-[11px] text-cinema-muted">{item.desc}</span>
            </Link>
          );
        })}
      </section>

      {/* Recently Viewed (LocalStorage) */}
      {recentlyViewed.length > 0 && (
        <MovieRow
          title="Recently Viewed"
          subtitle="Jump back into films you recently inspected."
          movies={recentlyViewed}
          accent="gold"
        />
      )}

      {/* Live TMDB Movie Carousels */}
      {apiReady && !error && (
        <div className="space-y-12 sm:space-y-14">
          {recError ? (
            <ErrorBanner
              variant="error"
              title="Recommendations temporarily unavailable"
              message={recError}
              action={
                <Button variant="secondary" size="sm" onClick={retryRecs}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </Button>
              }
            />
          ) : (
            <MovieRow
              title="Recommended For You"
              subtitle={recSubtitle}
              movies={recommendations}
              isLoading={isLoading || recLoading}
              actionLabel={
                basisGenres[0] ? `More ${basisGenres[0].name}` : 'Explore More'
              }
              actionTo={
                basisGenres[0]
                  ? `/explore?genre=${basisGenres[0].id}`
                  : '/explore?sort=vote_average.desc'
              }
              accent="gold"
            />
          )}

          <MovieRow
            title="Trending This Week"
            subtitle="The most talked-about films rising right now."
            movies={sections.trending}
            isLoading={isLoading}
            actionLabel="View All"
            actionTo="/explore?sort=popularity.desc"
            accent="red"
          />

          <MovieRow
            title="Popular Movies"
            subtitle="Audience favorites making waves across theaters and streaming."
            movies={sections.popular}
            isLoading={isLoading}
            actionLabel="View All"
            actionTo="/explore?sort=popularity.desc"
            accent="red"
          />

          <MovieRow
            title="Top Rated Classics"
            subtitle="Critically acclaimed cinema ranked highest by voters."
            movies={sections.topRated}
            isLoading={isLoading}
            actionLabel="View All"
            actionTo="/explore?sort=vote_average.desc"
            accent="gold"
          />

          <MovieRow
            title="Coming Soon"
            subtitle="Anticipated releases heading to the big screen."
            movies={sections.upcoming}
            isLoading={isLoading}
            actionLabel="View All"
            actionTo="/explore?sort=primary_release_date.desc"
            accent="red"
          />
        </div>
      )}
    </div>
  );
}

export default HomePage;
