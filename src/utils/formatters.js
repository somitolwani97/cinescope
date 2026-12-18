import { TMDB_CONFIG } from './constants';

/**
 * Build a TMDB image CDN URL or return null when no path is available.
 */
export function getImageUrl(path, size = 'w500') {
  if (!path) return null;
  return `${TMDB_CONFIG.IMAGE_BASE_URL}/${size}${path}`;
}

export function getPosterUrl(path, size = TMDB_CONFIG.POSTER_SIZES.lg) {
  return getImageUrl(path, size);
}

export function getBackdropUrl(path, size = TMDB_CONFIG.BACKDROP_SIZES.lg) {
  return getImageUrl(path, size);
}

export function getProfileUrl(path, size = TMDB_CONFIG.PROFILE_SIZES.sm) {
  return getImageUrl(path, size);
}

export function getProviderLogoUrl(path, size = TMDB_CONFIG.LOGO_SIZES.sm) {
  return getImageUrl(path, size);
}

/**
 * Safely resolve a TMDB reviewer avatar path (can be full /https://... or CDN path).
 */
export function getAvatarUrl(path) {
  if (!path) return null;
  if (path.startsWith('/http')) {
    return path.slice(1);
  }
  if (path.startsWith('http')) {
    return path;
  }
  return getImageUrl(path, 'w185');
}

/**
 * Extract 4-digit release year from a TMDB YYYY-MM-DD date string.
 */
export function getReleaseYear(dateString) {
  if (!dateString) return 'TBA';
  const year = new Date(dateString).getFullYear();
  return Number.isNaN(year) ? 'TBA' : String(year);
}

/**
 * Format a numeric TMDB rating to one decimal place.
 */
export function formatRating(rating) {
  if (typeof rating !== 'number' || Number.isNaN(rating) || rating <= 0) {
    return 'NR';
  }
  return rating.toFixed(1);
}

/**
 * Format runtime in minutes to e.g. "2h 14m".
 */
export function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Format a release date to e.g. "May 14, 2024".
 */
export function formatReleaseDate(dateString) {
  if (!dateString) return 'Release date TBA';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Release date TBA';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Build a dynamic array of release years for Explore filtering.
 */
export function getYearOptions(startYear = 1970) {
  const currentYear = new Date().getFullYear() + 1;
  const years = [];
  for (let y = currentYear; y >= startYear; y -= 1) {
    years.push(y);
  }
  return years;
}
