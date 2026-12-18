import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Eye,
  Film,
  Globe,
  Heart,
  Play,
  RefreshCw,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import {
  formatReleaseDate,
  formatRuntime,
  getBackdropUrl,
  getPosterUrl,
} from '../utils/formatters';
import {
  getRegionalReleaseInfo,
  getReleaseStatus,
} from '../utils/releaseUtils';
import { COUNTRY_MAP } from '../utils/constants';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { GenreBadge, RatingBadge, StatusBadge } from '../components/common/Badge';
import { CountrySelector } from '../components/common/CountrySelector';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { PosterFallback } from '../components/common/PosterFallback';
import { ReleaseStatusBadge } from '../components/common/ReleaseStatusBadge';
import { SectionHeader } from '../components/common/SectionHeader';
import { MovieDetailsSkeleton } from '../components/common/Skeletons';
import { CastStrip } from '../components/movie/CastStrip';
import { MovieRow } from '../components/movie/MovieRow';
import { MovieReviews } from '../components/movie/MovieReviews';
import { MoviePhotos } from '../components/movie/MoviePhotos';
import { TrailerModal } from '../components/movie/TrailerModal';
import { WatchProvidersCard } from '../components/movie/WatchProvidersCard';

function extractKeyCrew(crew = []) {
  const uniquePeople = (list) => {
    const seen = new Set();
    return list
      .filter((person) => {
        if (!person?.id || seen.has(person.id)) return false;
        seen.add(person.id);
        return true;
      })
      .slice(0, 4);
  };

  return [
    {
      label: 'Director',
      people: uniquePeople(crew.filter((p) => p.job === 'Director')),
      clickable: true,
    },
    {
      label: 'Writing',
      people: uniquePeople(
        crew.filter(
          (p) =>
            p.job === 'Screenplay' || p.job === 'Writer' || p.job === 'Story'
        )
      ),
      clickable: true,
    },
    {
      label: 'Producer',
      people: uniquePeople(crew.filter((p) => p.job === 'Producer')),
      clickable: false,
    },
    {
      label: 'Cinematography',
      people: uniquePeople(
        crew.filter((p) => p.job === 'Director of Photography')
      ),
      clickable: false,
    },
    {
      label: 'Music',
      people: uniquePeople(
        crew.filter((p) => p.job === 'Original Music Composer')
      ),
      clickable: false,
    },
  ].filter((group) => group.people.length > 0);
}

function pickBestTrailer(videosPayload) {
  const list = Array.isArray(videosPayload?.results)
    ? videosPayload.results
    : [];
  const youtube = list.filter((v) => v.site === 'YouTube' && v.key);
  if (youtube.length === 0) return null;
  return (
    youtube.find((v) => v.type === 'Trailer' && v.official) ||
    youtube.find((v) => v.type === 'Trailer') ||
    youtube.find((v) => v.type === 'Teaser' && v.official) ||
    youtube[0]
  );
}

function formatCurrency(value) {
  if (!value || value <= 0) return 'Not available';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function MovieDetailsPage() {
  const { id } = useParams();
  const isValidId = Boolean(id && /^\d+$/.test(id));
  const apiReady = isTmdbConfigured();

  const {
    isInWatchlist,
    isWatched,
    isFavorite,
    isInCompare,
    toggleWatchlist,
    markAsWatched,
    removeFromWatched,
    toggleFavorite,
    toggleCompare,
    addRecentlyViewed,
    registerGenres,
    selectedRegion,
    setSelectedRegion,
  } = useMovies();

  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [similarMovies, setSimilarMovies] = useState([]);
  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [videosPayload, setVideosPayload] = useState(null);
  const [releaseDatesPayload, setReleaseDatesPayload] = useState(null);
  const [providersPayload, setProvidersPayload] = useState(null);
  const [imagesPayload, setImagesPayload] = useState(null);
  const [isLoading, setIsLoading] = useState(isValidId && apiReady);
  const [error, setError] = useState(null);
  const [posterError, setPosterError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    setPosterError(false);
    setBackdropError(false);
    setTrailerOpen(false);
  }, [id]);

  useEffect(() => {
    if (!isValidId || !apiReady) {
      setIsLoading(false);
      setError(null);
      setMovie(null);
      return undefined;
    }

    const controller = new AbortController();

    async function loadMovieDetails() {
      setIsLoading(true);
      setError(null);

      try {
        const [
          detailsRes,
          creditsRes,
          similarRes,
          recsRes,
          reviewsRes,
          videosRes,
          releaseDatesRes,
          providersRes,
          imagesRes,
        ] = await Promise.allSettled([
          tmdbService.getMovieDetails(id, { signal: controller.signal }),
          tmdbService.getMovieCredits(id, { signal: controller.signal }),
          tmdbService.getSimilarMovies(id, 1, { signal: controller.signal }),
          tmdbService.getRecommendedMovies(id, 1, {
            signal: controller.signal,
          }),
          tmdbService.getMovieReviews(id, 1, { signal: controller.signal }),
          tmdbService.getMovieVideos(id, { signal: controller.signal }),
          tmdbService.getMovieReleaseDates(id, { signal: controller.signal }),
          tmdbService.getWatchProviders(id, { signal: controller.signal }),
          tmdbService.getMovieImages(id, { signal: controller.signal }),
        ]);

        if (controller.signal.aborted) return;

        if (detailsRes.status === 'rejected') {
          throw detailsRes.reason;
        }

        const details = detailsRes.value;
        setMovie(details);
        addRecentlyViewed(details);

        if (Array.isArray(details?.genres) && details.genres.length > 0) {
          registerGenres(details.genres);
        }

        setCredits(
          creditsRes.status === 'fulfilled'
            ? {
                cast: creditsRes.value?.cast || [],
                crew: creditsRes.value?.crew || [],
              }
            : { cast: [], crew: [] }
        );
        setSimilarMovies(
          similarRes.status === 'fulfilled'
            ? similarRes.value?.results || []
            : []
        );
        setRecommendedMovies(
          recsRes.status === 'fulfilled' ? recsRes.value?.results || [] : []
        );
        setReviews(
          reviewsRes.status === 'fulfilled'
            ? reviewsRes.value?.results || []
            : []
        );
        setVideosPayload(
          videosRes.status === 'fulfilled' ? videosRes.value : null
        );
        setReleaseDatesPayload(
          releaseDatesRes.status === 'fulfilled' ? releaseDatesRes.value : null
        );
        setProvidersPayload(
          providersRes.status === 'fulfilled' ? providersRes.value : null
        );
        setImagesPayload(
          imagesRes.status === 'fulfilled' ? imagesRes.value : null
        );
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(
            err?.message || 'Unable to load movie details from TMDB.'
          );
          setMovie(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadMovieDetails();
    return () => controller.abort();
  }, [id, isValidId, apiReady, addRecentlyViewed, registerGenres, reloadToken]);

  const keyCrew = useMemo(() => extractKeyCrew(credits.crew), [credits.crew]);
  const trailer = useMemo(() => pickBestTrailer(videosPayload), [videosPayload]);
  const regionalInfo = useMemo(
    () =>
      releaseDatesPayload
        ? getRegionalReleaseInfo(releaseDatesPayload, selectedRegion)
        : null,
    [releaseDatesPayload, selectedRegion]
  );
  const globalReleaseStatus = useMemo(
    () => (movie ? getReleaseStatus(movie) : null),
    [movie]
  );
  const regionalReleaseStatus = useMemo(
    () => (movie ? getReleaseStatus(movie, regionalInfo) : null),
    [movie, regionalInfo]
  );

  if (!isValidId) {
    return (
      <div className="cinema-container space-y-8 pb-10 pt-6 sm:pt-8">
        <Link
          to="/explore"
          className="group inline-flex items-center gap-2 text-sm font-medium text-cinema-muted transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Explore</span>
        </Link>
        <EmptyState
          icon={Film}
          title="Invalid Movie ID"
          description="The requested movie identifier could not be parsed. Please choose a movie from Home or Explore."
          actionLabel="Explore Movies"
          actionTo="/explore"
          secondaryActionLabel="Go Home"
          secondaryActionTo="/"
        />
      </div>
    );
  }

  const saved = movie ? isInWatchlist(movie.id) : false;
  const seen = movie ? isWatched(movie.id) : false;
  const favorited = movie ? isFavorite(movie.id) : false;
  const comparing = movie ? isInCompare(movie.id) : false;
  const backdropUrl =
    movie && !backdropError
      ? getBackdropUrl(movie.backdrop_path || movie.poster_path, 'original')
      : null;
  const posterUrl =
    movie && !posterError ? getPosterUrl(movie.poster_path, 'w500') : null;
  const regionName = COUNTRY_MAP[selectedRegion]?.name || selectedRegion;
  const productionCountries = Array.isArray(movie?.production_countries)
    ? movie.production_countries.map((c) => c.name).filter(Boolean)
    : [];

  return (
    <div className="cinema-container space-y-10 pb-12 pt-6 sm:space-y-12 sm:pt-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/explore"
          className="group inline-flex items-center gap-2 text-sm font-medium text-cinema-muted transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Explore</span>
        </Link>

        <StatusBadge label={`Movie ID · ${id}`} tone="gold" />
      </div>

      {!apiReady && (
        <>
          <ErrorBanner
            variant="config"
            title="Configure VITE_TMDB_API_KEY to view live movie details"
            message="Add your TMDB v3 API key to .env and restart the dev server to load dynamic movie information."
          />
          <MovieDetailsSkeleton />
        </>
      )}

      {apiReady && isLoading && <MovieDetailsSkeleton />}

      {apiReady && !isLoading && error && (
        <EmptyState
          icon={Film}
          title="Could not load movie details"
          description={error}
          actionLabel="Retry"
          onAction={() => setReloadToken((prev) => prev + 1)}
          secondaryActionLabel="Explore Movies"
          secondaryActionTo="/explore"
        />
      )}

      {apiReady && !isLoading && !error && movie && (
        <>
          {/* Hero Backdrop Card */}
          <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-cinema-surface shadow-cinema-card">
            {backdropUrl ? (
              <img
                src={backdropUrl}
                alt={`${movie.title} backdrop`}
                onError={() => setBackdropError(true)}
                className="absolute inset-0 h-full w-full object-cover object-top opacity-60"
              />
            ) : (
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_75%_25%,rgba(229,9,20,0.2),transparent_65%),linear-gradient(135deg,#181820_0%,#09090b_100%)]"
                aria-hidden="true"
              />
            )}
            <div className="absolute inset-0 bg-hero-vignette" aria-hidden="true" />
            <div className="absolute inset-0 bg-hero-bottom" aria-hidden="true" />

            <div className="relative z-10 flex flex-col gap-7 p-6 sm:p-10 md:flex-row md:items-end lg:gap-10 lg:p-12">
              {/* Poster */}
              <div className="aspect-[2/3] w-44 shrink-0 overflow-hidden rounded-2xl border border-white/[0.14] bg-cinema-elevated shadow-2xl sm:w-52 lg:w-64">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={`${movie.title} poster`}
                    onError={() => setPosterError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <PosterFallback title={movie.title} />
                )}
              </div>

              {/* Meta & Actions */}
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RatingBadge rating={movie.vote_average} size="lg" />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/55 px-3 py-1 text-xs text-zinc-300 backdrop-blur-md">
                    <Users className="h-3.5 w-3.5 text-cinema-gold" />
                    {movie.vote_count > 0
                      ? `${movie.vote_count.toLocaleString()} votes`
                      : 'No votes yet'}
                  </span>
                  {movie.status &&
                    !(
                      movie.status === 'Released' &&
                      regionalReleaseStatus?.code === 'released'
                    ) && (
                      <StatusBadge
                        label={movie.status}
                        tone={movie.status === 'Released' ? 'emerald' : 'gold'}
                      />
                    )}
                  <ReleaseStatusBadge
                    status={regionalReleaseStatus}
                    showCountdown
                  />
                </div>

                <div>
                  <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {movie.title}
                  </h1>
                  {movie.original_title && movie.original_title !== movie.title && (
                    <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
                      Original Title:{' '}
                      <span className="font-medium text-white">
                        {movie.original_title}
                      </span>
                    </p>
                  )}
                  {movie.tagline && (
                    <p className="mt-2 text-sm italic text-cinema-gold/95 sm:text-base">
                      &ldquo;{movie.tagline}&rdquo;
                    </p>
                  )}
                </div>

                {/* Release / Runtime / Language */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-200 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-cinema-gold" />
                    {movie.release_date
                      ? formatReleaseDate(movie.release_date)
                      : 'Not available'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-cinema-gold" />
                    {movie.runtime > 0
                      ? formatRuntime(movie.runtime)
                      : 'Not available'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 uppercase">
                    <Globe className="h-4 w-4 text-cinema-gold" />
                    {movie.original_language || 'N/A'}
                  </span>
                  {regionalInfo?.certification && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.15] bg-black/50 px-2 py-0.5 text-xs font-bold text-white">
                      <ShieldCheck className="h-3.5 w-3.5 text-cinema-gold" />
                      {regionalInfo.certification} ({selectedRegion})
                    </span>
                  )}
                </div>

                {/* Genres */}
                {Array.isArray(movie.genres) && movie.genres.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {movie.genres.map((genre) => (
                      <Link key={genre.id} to={`/genres?genre=${genre.id}`}>
                        <GenreBadge
                          label={genre.name}
                          className="transition-colors hover:border-cinema-gold/50 hover:text-white"
                        />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Synopsis */}
                <div className="max-w-3xl pt-1">
                  <h2 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                    Synopsis
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-200 sm:text-base">
                    {movie.overview || 'Not available.'}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  {trailer && (
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={() => setTrailerOpen(true)}
                    >
                      <Play className="h-[18px] w-[18px] fill-white" />
                      <span>Watch Trailer</span>
                    </Button>
                  )}

                  <Button
                    variant={saved ? 'gold' : trailer ? 'secondary' : 'primary'}
                    size="lg"
                    onClick={() => toggleWatchlist(movie)}
                  >
                    <Bookmark
                      className={`h-[18px] w-[18px] ${
                        saved ? 'fill-zinc-950' : ''
                      }`}
                    />
                    <span>{saved ? 'In Watchlist' : 'Watchlist'}</span>
                  </Button>

                  <Button
                    variant={seen ? 'secondary' : 'outline'}
                    size="lg"
                    onClick={() =>
                      seen ? removeFromWatched(movie.id) : markAsWatched(movie)
                    }
                    className={
                      seen
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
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

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => toggleFavorite(movie)}
                    title={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
                    aria-label={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
                    className={
                      favorited
                        ? 'border-cinema-red/70 bg-cinema-red text-white'
                        : 'bg-black/35'
                    }
                  >
                    <Heart className={`h-4 w-4 ${favorited ? 'fill-white' : ''}`} />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => toggleCompare(movie)}
                    title={comparing ? 'Remove from Compare' : 'Add to Compare'}
                    aria-label={comparing ? 'Remove from Compare' : 'Add to Compare'}
                    className={
                      comparing
                        ? 'border-cinema-gold/70 bg-cinema-gold text-zinc-950'
                        : 'bg-black/35'
                    }
                  >
                    <Scale className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReloadToken((prev) => prev + 1)}
                    aria-label="Refresh movie details"
                    className="ml-auto hidden sm:inline-flex"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Refresh</span>
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* Regional Release Dates & Certification */}
          <section className="glass-surface relative z-30 space-y-5 rounded-2xl p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-lg font-semibold text-white">
                  Regional Release Status &amp; Certification
                </h2>
                <p className="mt-1 text-xs text-cinema-muted">
                  Regional release dates &amp; certification directly for {regionName} without assuming international parity.
                </p>
              </div>
              <CountrySelector
                value={selectedRegion}
                onChange={setSelectedRegion}
                compact
                align="right"
                className="w-full sm:w-52"
              />
            </div>

            {regionalInfo?.hasRegionalData ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {regionalInfo.entries.slice(0, 6).map((entry, idx) => (
                  <div
                    key={`${entry.date}-${entry.type}-${idx}`}
                    className="rounded-xl border border-white/[0.08] bg-black/30 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-cinema-gold">
                        {entry.typeLabel}
                      </span>
                      {entry.certification && (
                        <span className="rounded bg-white/[0.1] px-2 py-0.5 text-[10px] font-bold text-white">
                          {entry.certification}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-white">
                      {formatReleaseDate(entry.date)}
                    </p>
                    {entry.note && (
                      <p className="mt-1 text-xs text-cinema-muted">{entry.note}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-orange-500/25 bg-orange-950/20 p-4 text-xs leading-relaxed text-orange-100 sm:text-sm">
                No confirmed theatrical or digital release date was found
                for <strong className="text-white">{regionName}</strong>.
                {globalReleaseStatus?.isReleased
                  ? ` This movie has released internationally (${formatReleaseDate(
                      movie.release_date
                    )}), so its ${regionName} release status remains unconfirmed.`
                  : ''}
              </div>
            )}
          </section>

          {/* Crew & Production Metadata */}
          <section className="glass-surface rounded-2xl p-6">
            <SectionHeader
              title="Director, Crew & Production"
              subtitle="Click directors or writers to open their filmography."
              accent="red"
              className="mb-5"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {keyCrew.map((group) => (
                <div
                  key={group.label}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cinema-gold">
                    {group.label}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-sm font-medium text-zinc-100">
                    {group.people.map((person, index) => (
                      <span key={person.id}>
                        {group.clickable ? (
                          <Link
                            to={`/person/${person.id}`}
                            className="transition-colors hover:text-cinema-gold hover:underline"
                          >
                            {person.name}
                          </Link>
                        ) : (
                          person.name
                        )}
                        {index < group.people.length - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cinema-subtle">
                  Production Countries
                </p>
                <p className="mt-1.5 text-sm font-medium text-zinc-100">
                  {productionCountries.length > 0
                    ? productionCountries.join(', ')
                    : 'Not available'}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cinema-subtle">
                  Budget
                </p>
                <p className="mt-1.5 text-sm font-medium text-zinc-100">
                  {formatCurrency(movie.budget)}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cinema-subtle">
                  Box Office Revenue
                </p>
                <p className="mt-1.5 text-sm font-medium text-zinc-100">
                  {formatCurrency(movie.revenue)}
                </p>
              </div>
            </div>
          </section>

          {/* Where to Watch */}
          <WatchProvidersCard
            providersPayload={providersPayload}
            region={selectedRegion}
            onRegionChange={setSelectedRegion}
          />

          {/* Cast Strip */}
          <CastStrip cast={credits.cast} />

          {/* Movie Photos (Released movies only; falls back to trailer link if empty) */}
          <MoviePhotos
            isReleased={Boolean(globalReleaseStatus?.isReleased)}
            imagesPayload={imagesPayload}
            trailer={trailer}
            movieTitle={movie.title}
            onOpenTrailer={() => setTrailerOpen(true)}
          />

          {/* Reviews (Local Personal + TMDB Community only if Released) */}
          <MovieReviews
            movieId={movie.id}
            movieTitle={movie.title}
            isReleased={Boolean(globalReleaseStatus?.isReleased)}
            tmdbReviews={reviews}
          />

          {/* Recommended Movies */}
          {recommendedMovies.length > 0 && (
            <MovieRow
              title="Recommended Movies"
              subtitle={`Viewers who enjoyed ${movie.title} also liked these titles.`}
              movies={recommendedMovies}
              accent="gold"
            />
          )}

          {/* Similar Movies */}
          {similarMovies.length > 0 && (
            <MovieRow
              title="Similar Movies"
              subtitle="Films sharing genres, themes, and tone."
              movies={similarMovies}
              accent="red"
            />
          )}

          {/* Trailer Modal */}
          <TrailerModal
            isOpen={trailerOpen}
            onClose={() => setTrailerOpen(false)}
            video={trailer}
            movieTitle={movie.title}
          />
        </>
      )}
    </div>
  );
}

export default MovieDetailsPage;
