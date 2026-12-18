import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  RefreshCw,
  User,
} from 'lucide-react';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { formatReleaseDate, getProfileUrl } from '../utils/formatters';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { MovieGrid } from '../components/movie/MovieGrid';

function dedupeById(movies = []) {
  const seen = new Set();
  return movies.filter((m) => {
    if (!m?.id || seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

export function PersonPage() {
  const { id } = useParams();
  const isValidId = Boolean(id && /^\d+$/.test(id));
  const apiReady = isTmdbConfigured();

  const [person, setPerson] = useState(null);
  const [castCredits, setCastCredits] = useState([]);
  const [crewCredits, setCrewCredits] = useState([]);
  const [activeTab, setActiveTab] = useState('acting');
  const [sortBy, setSortBy] = useState('popularity');
  const [bioExpanded, setBioExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isLoading, setIsLoading] = useState(isValidId && apiReady);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    setImgError(false);
    setBioExpanded(false);
  }, [id]);

  useEffect(() => {
    if (!isValidId || !apiReady) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    async function loadPerson() {
      setIsLoading(true);
      setError(null);

      try {
        const [detailsRes, creditsRes] = await Promise.allSettled([
          tmdbService.getPersonDetails(id, { signal: controller.signal }),
          tmdbService.getPersonMovieCredits(id, { signal: controller.signal }),
        ]);

        if (controller.signal.aborted) return;

        if (detailsRes.status === 'rejected') {
          throw detailsRes.reason;
        }

        const personData = detailsRes.value;
        const acting = dedupeById(
          creditsRes.status === 'fulfilled' ? creditsRes.value?.cast || [] : []
        );
        const directing = dedupeById(
          creditsRes.status === 'fulfilled'
            ? (creditsRes.value?.crew || []).filter(
                (c) =>
                  c.job === 'Director' ||
                  c.job === 'Screenplay' ||
                  c.job === 'Writer'
              )
            : []
        );

        setPerson(personData);
        setCastCredits(acting);
        setCrewCredits(directing);

        if (
          personData?.known_for_department === 'Directing' &&
          directing.length > 0
        ) {
          setActiveTab('directing');
        } else if (acting.length > 0) {
          setActiveTab('acting');
        } else {
          setActiveTab('directing');
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to load filmography.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadPerson();
    return () => controller.abort();
  }, [id, isValidId, apiReady, reloadToken]);

  const sortedCredits = useMemo(() => {
    const source = activeTab === 'acting' ? castCredits : crewCredits;
    const copy = [...source];
    if (sortBy === 'newest') {
      copy.sort((a, b) =>
        String(b.release_date || '').localeCompare(String(a.release_date || ''))
      );
    } else if (sortBy === 'rating') {
      copy.sort(
        (a, b) => (Number(b.vote_average) || 0) - (Number(a.vote_average) || 0)
      );
    } else {
      copy.sort(
        (a, b) => (Number(b.popularity) || 0) - (Number(a.popularity) || 0)
      );
    }
    return copy;
  }, [activeTab, castCredits, crewCredits, sortBy]);

  if (!isValidId) {
    return (
      <div className="cinema-container py-10">
        <EmptyState
          icon={User}
          title="Invalid Person ID"
          description="Select an actor or director from any movie detail page."
          actionLabel="Explore Movies"
          actionTo="/explore"
        />
      </div>
    );
  }

  const profileUrl =
    person && !imgError ? getProfileUrl(person.profile_path, 'h632') : null;
  const bio = person?.biography?.trim() || '';
  const isLongBio = bio.length > 420;

  return (
    <div className="cinema-container space-y-10 pb-12 pt-6 sm:pt-8">
      <Link
        to="/explore"
        className="group inline-flex items-center gap-2 text-sm font-medium text-cinema-muted transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        <span>Back to Explore</span>
      </Link>

      {!apiReady && (
        <ErrorBanner
          variant="config"
          title="TMDB API key required"
          message="Add VITE_TMDB_API_KEY in .env to view actor and director filmographies."
        />
      )}

      {apiReady && isLoading && (
        <div className="h-72 rounded-3xl border border-white/[0.08] skeleton-shimmer" />
      )}

      {apiReady && !isLoading && error && (
        <EmptyState
          icon={User}
          title="Could not load filmography"
          description={error}
          actionLabel="Retry"
          onAction={() => setReloadToken((prev) => prev + 1)}
          secondaryActionLabel="Explore Movies"
          secondaryActionTo="/explore"
        />
      )}

      {apiReady && !isLoading && !error && person && (
        <>
          <section className="glass-surface flex flex-col gap-7 rounded-3xl p-6 sm:p-8 md:flex-row">
            <div className="aspect-[2/3] w-44 shrink-0 overflow-hidden rounded-2xl border border-white/[0.12] bg-cinema-elevated sm:w-52">
              {profileUrl ? (
                <img
                  src={profileUrl}
                  alt={person.name}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-cinema-subtle">
                  <User className="h-14 w-14" />
                </div>
              )}
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={person.known_for_department || 'Film Artist'}
                  tone="gold"
                />
                <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-300">
                  {castCredits.length} Acting · {crewCredits.length} Directing / Writing
                </span>
              </div>

              <h1 className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
                {person.name}
              </h1>

              <div className="flex flex-wrap gap-4 text-xs text-zinc-300 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-cinema-gold" />
                  {person.birthday
                    ? formatReleaseDate(person.birthday)
                    : 'Birthday not available'}
                </span>
                {person.place_of_birth && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-cinema-gold" />
                    {person.place_of_birth}
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-cinema-subtle">
                  Biography
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                  {bio
                    ? isLongBio && !bioExpanded
                      ? `${bio.slice(0, 420).trim()}…`
                      : bio
                    : 'Biography not available.'}
                </p>
                {isLongBio && (
                  <button
                    type="button"
                    onClick={() => setBioExpanded((prev) => !prev)}
                    className="mt-2 text-xs font-semibold text-cinema-gold hover:text-cinema-gold-hover"
                  >
                    {bioExpanded ? 'Show Less' : 'Read More'}
                  </button>
                )}
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReloadToken((prev) => prev + 1)}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </Button>
            </div>
          </section>

          {/* Filmography Tabs & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('acting')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === 'acting'
                    ? 'bg-cinema-red text-white shadow-cinema-glow-red'
                    : 'border border-white/[0.1] bg-white/[0.04] text-cinema-muted hover:text-white'
                }`}
              >
                Acting ({castCredits.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('directing')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  activeTab === 'directing'
                    ? 'bg-cinema-red text-white shadow-cinema-glow-red'
                    : 'border border-white/[0.1] bg-white/[0.04] text-cinema-muted hover:text-white'
                }`}
              >
                Directing &amp; Writing ({crewCredits.length})
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort filmography"
              className="cinema-input w-48"
            >
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

          <MovieGrid
            movies={sortedCredits}
            showReleaseStatus
            emptyContent={
              <EmptyState
                icon={User}
                title="No movies in this category"
                description="Switch tabs to inspect other movie credits for this person."
              />
            }
          />
        </>
      )}
    </div>
  );
}

export default PersonPage;
