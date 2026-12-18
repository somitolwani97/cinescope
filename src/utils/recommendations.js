/**
 * Pure helper utilities for CineScope's personalized recommendation engine.
 * Full API orchestration will be wired in subsequent phases.
 */

/**
 * Normalize a movie's genres into [{ id, name }] regardless of whether it came
 * from a list endpoint (genre_ids) or a detail endpoint (genres).
 */
export function extractGenreEntries(movie, genreLookup = {}) {
  if (Array.isArray(movie?.genres) && movie.genres.length > 0) {
    return movie.genres
      .filter((genre) => genre && genre.id != null)
      .map((genre) => ({
        id: genre.id,
        name: genre.name || genreLookup[genre.id] || `Genre ${genre.id}`,
      }));
  }

  if (Array.isArray(movie?.genre_ids) && movie.genre_ids.length > 0) {
    return movie.genre_ids.map((id) => ({
      id,
      name: genreLookup[id] || `Genre ${id}`,
    }));
  }

  return [];
}

/**
 * Compute sorted genre frequency statistics across watched movies.
 */
export function computeGenreStats(watchedMovies = [], genreLookup = {}) {
  const counts = new Map();

  for (const movie of watchedMovies) {
    const genres = extractGenreEntries(movie, genreLookup);
    for (const genre of genres) {
      const existing = counts.get(genre.id);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(genre.id, { id: genre.id, name: genre.name, count: 1 });
      }
    }
  }

  const totalAssignments = Array.from(counts.values()).reduce(
    (sum, item) => sum + item.count,
    0
  );

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      ...item,
      percentage:
        totalAssignments > 0
          ? Math.round((item.count / totalAssignments) * 100)
          : 0,
    }));
}

/**
 * Return the top N genre IDs preferred by the user's watch history.
 */
export function getTopGenreIds(watchedMovies = [], limit = 3) {
  return computeGenreStats(watchedMovies)
    .slice(0, limit)
    .map((genre) => genre.id);
}

/**
 * Deduplicate, exclude already tracked movies, and rank recommendation candidates
 * using a balanced TMDB rating + popularity score.
 */
export function rankRecommendationCandidates(candidates = [], excludedIds = new Set()) {
  const seen = new Set();

  return candidates
    .filter((movie) => {
      if (!movie?.id) return false;
      if (excludedIds.has(movie.id) || seen.has(movie.id)) return false;
      seen.add(movie.id);
      return true;
    })
    .map((movie) => {
      const rating = Number(movie.vote_average) || 0;
      const popularity = Math.log10((Number(movie.popularity) || 0) + 1);
      const score = rating * 0.68 + popularity * 1.45;
      return { movie, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.movie);
}
