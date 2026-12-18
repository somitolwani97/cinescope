import { useEffect, useState } from 'react';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';
import { useMovies } from './useMovies';
import {
  computeGenreStats,
  rankRecommendationCandidates,
} from '../utils/recommendations';

/**
 * Personalized recommendation hook:
 * - Analyzes watched movie genres and finds top genres.
 * - Fetches candidate movies from those genres via TMDB /discover/movie.
 * - Excludes already watched and watchlisted movies.
 * - Ranks candidates using TMDB rating + popularity.
 * - Falls back to trending + popular when there is no watch history.
 */
export function useRecommendations({
  trendingFallback = [],
  popularFallback = [],
  enabled = true,
  limit = 16,
} = {}) {
  const { watched, watchlist, genreLookup } = useMovies();
  const [recommendations, setRecommendations] = useState([]);
  const [basisGenres, setBasisGenres] = useState([]);
  const [isPersonalized, setIsPersonalized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = () => setReloadToken((prev) => prev + 1);

  // Stable key for watched genre signature so we only refetch when preferences change
  const watchedGenreSignature = computeGenreStats(watched, genreLookup)
    .slice(0, 3)
    .map((g) => g.id)
    .join(',');

  const genreCount = Object.keys(genreLookup).length;
  const excludedKey = [...watched, ...watchlist]
    .map((m) => m.id)
    .sort((a, b) => a - b)
    .join(',');

  useEffect(() => {
    if (!enabled || !isTmdbConfigured()) {
      setRecommendations([]);
      setBasisGenres([]);
      setIsPersonalized(false);
      setIsLoading(false);
      setError(null);
      return undefined;
    }

    const controller = new AbortController();
    const excludedIds = new Set([...watched, ...watchlist].map((m) => m.id));
    const topGenres = computeGenreStats(watched, genreLookup).slice(0, 3);

    async function loadRecommendations() {
      setIsLoading(true);
      setError(null);

      try {
        if (topGenres.length > 0) {
          // Query top preferred genres (combined OR list + top single genre for strong relevance)
          const orGenres = topGenres.map((g) => g.id).join('|');
          const primaryGenre = topGenres[0].id;

          const requests = [
            tmdbService.discoverMovies(
              {
                with_genres: orGenres,
                sort_by: 'popularity.desc',
                'vote_count.gte': 120,
                page: 1,
              },
              { signal: controller.signal }
            ),
            tmdbService.discoverMovies(
              {
                with_genres: primaryGenre,
                sort_by: 'vote_average.desc',
                'vote_count.gte': 250,
                page: 1,
              },
              { signal: controller.signal }
            ),
          ];

          const settled = await Promise.allSettled(requests);
          const candidates = settled.flatMap((result) =>
            result.status === 'fulfilled' && Array.isArray(result.value?.results)
              ? result.value.results
              : []
          );

          let ranked = rankRecommendationCandidates(candidates, excludedIds);

          // Top up with fallback if exclusions left too few results
          if (ranked.length < 8) {
            ranked = rankRecommendationCandidates(
              [...candidates, ...trendingFallback, ...popularFallback],
              excludedIds
            );
          }

          if (!controller.signal.aborted) {
            setRecommendations(ranked.slice(0, limit));
            setBasisGenres(topGenres);
            setIsPersonalized(true);
          }
          return;
        }

        // No watch history yet: rank trending + popular candidates
        let fallbackCandidates = [...trendingFallback, ...popularFallback];
        if (fallbackCandidates.length === 0) {
          const [trendingRes, popularRes] = await Promise.allSettled([
            tmdbService.getTrendingMovies(1, { signal: controller.signal }),
            tmdbService.getPopularMovies(1, { signal: controller.signal }),
          ]);
          fallbackCandidates = [
            ...(trendingRes.status === 'fulfilled'
              ? trendingRes.value?.results || []
              : []),
            ...(popularRes.status === 'fulfilled'
              ? popularRes.value?.results || []
              : []),
          ];
        }

        const ranked = rankRecommendationCandidates(
          fallbackCandidates,
          excludedIds
        );

        if (!controller.signal.aborted) {
          setRecommendations(ranked.slice(0, limit));
          setBasisGenres([]);
          setIsPersonalized(false);
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to generate recommendations.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadRecommendations();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    enabled,
    watchedGenreSignature,
    genreCount,
    excludedKey,
    trendingFallback,
    popularFallback,
    limit,
    reloadToken,
  ]);

  return {
    recommendations,
    basisGenres,
    isPersonalized,
    isLoading,
    error,
    retry,
  };
}

export default useRecommendations;
