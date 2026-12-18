import { TMDB_CONFIG } from '../utils/constants';
import { ensureMovieOnly } from '../utils/releaseUtils';

/**
 * Centralized TMDB REST API service.
 *
 * Configure your API key via `.env`:
 *   VITE_TMDB_API_KEY=your_tmdb_api_key_here
 */

const TMDB_API_KEY = (import.meta.env.VITE_TMDB_API_KEY || '').trim();

export const TMDB_ENDPOINTS = {
  TRENDING: '/trending/movie/week',
  POPULAR: '/movie/popular',
  TOP_RATED: '/movie/top_rated',
  UPCOMING: '/movie/upcoming',
  NOW_PLAYING: '/movie/now_playing',
  SEARCH: '/search/movie',
  GENRES: '/genre/movie/list',
  DISCOVER: '/discover/movie',
  MOVIE_DETAILS: (id) => `/movie/${id}`,
  MOVIE_CREDITS: (id) => `/movie/${id}/credits`,
  MOVIE_SIMILAR: (id) => `/movie/${id}/similar`,
  MOVIE_RECOMMENDATIONS: (id) => `/movie/${id}/recommendations`,
  MOVIE_REVIEWS: (id) => `/movie/${id}/reviews`,
  MOVIE_VIDEOS: (id) => `/movie/${id}/videos`,
  MOVIE_RELEASE_DATES: (id) => `/movie/${id}/release_dates`,
  MOVIE_WATCH_PROVIDERS: (id) => `/movie/${id}/watch/providers`,
  MOVIE_IMAGES: (id) => `/movie/${id}/images`,
  PERSON_DETAILS: (id) => `/person/${id}`,
  PERSON_MOVIE_CREDITS: (id) => `/person/${id}/movie_credits`,
};

export function isTmdbConfigured() {
  return Boolean(TMDB_API_KEY && TMDB_API_KEY !== 'your_tmdb_api_key_here');
}

export class TmdbApiError extends Error {
  constructor(message, { status = null, code = 'TMDB_ERROR' } = {}) {
    super(message);
    this.name = 'TmdbApiError';
    this.status = status;
    this.code = code;
  }
}

let cachedGenres = null;
let inflightGenresPromise = null;
const responseCache = new Map();
const CACHE_TTL_MS = 3 * 60 * 1000;

function getCacheKey(endpoint, params) {
  const sortedEntries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  return `${endpoint}?${new URLSearchParams(sortedEntries).toString()}`;
}

function readCache(key) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  return entry.data;
}

function writeCache(key, data) {
  if (responseCache.size > 140) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { timestamp: Date.now(), data });
}

export function clearTmdbCache() {
  cachedGenres = null;
  inflightGenresPromise = null;
  responseCache.clear();
}

async function requestTmdb(
  endpoint,
  params = {},
  { signal, useCache = true } = {}
) {
  if (!isTmdbConfigured()) {
    throw new TmdbApiError(
      'TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file to load live movie data.',
      { code: 'MISSING_API_KEY' }
    );
  }

  const cacheKey = getCacheKey(endpoint, params);
  if (useCache) {
    const cached = readCache(cacheKey);
    if (cached) return cached;
  }

  const url = new URL(`${TMDB_CONFIG.BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', TMDB_API_KEY);
  url.searchParams.set('language', 'en-US');

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  let response;
  try {
    response = await fetch(url.toString(), {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
    throw new TmdbApiError(
      'Network error while connecting to TMDB. Please check your internet connection and try again.',
      { code: 'NETWORK_ERROR' }
    );
  }

  if (!response.ok) {
    let message = `TMDB request failed with status ${response.status}.`;
    try {
      const payload = await response.json();
      if (payload?.status_message) {
        message = payload.status_message;
      }
    } catch {
      // Preserve default message if response body is not JSON.
    }

    if (response.status === 401) {
      throw new TmdbApiError(
        'Invalid TMDB API key. Verify VITE_TMDB_API_KEY in your .env file and restart the dev server.',
        { status: 401, code: 'INVALID_API_KEY' }
      );
    }
    if (response.status === 404) {
      throw new TmdbApiError('The requested resource could not be found on TMDB.', {
        status: 404,
        code: 'NOT_FOUND',
      });
    }
    if (response.status === 429) {
      throw new TmdbApiError(
        'TMDB rate limit reached. Please wait a moment and retry.',
        { status: 429, code: 'RATE_LIMITED' }
      );
    }

    throw new TmdbApiError(message, { status: response.status });
  }

  const data = await response.json();
  if (useCache) {
    writeCache(cacheKey, data);
  }
  return data;
}

async function requestMovieList(endpoint, params = {}, options = {}) {
  const data = await requestTmdb(endpoint, params, options);
  return {
    ...data,
    results: ensureMovieOnly(data?.results || []),
  };
}

export const tmdbService = {
  isConfigured: isTmdbConfigured,
  clearCache: clearTmdbCache,

  // Core discovery lists (strictly movies only)
  getTrendingMovies: (page = 1, options) =>
    requestMovieList(TMDB_ENDPOINTS.TRENDING, { page }, options),
  getPopularMovies: (page = 1, options, region = '') =>
    requestMovieList(TMDB_ENDPOINTS.POPULAR, { page, region }, options),
  getTopRatedMovies: (page = 1, options, region = '') =>
    requestMovieList(TMDB_ENDPOINTS.TOP_RATED, { page, region }, options),
  getUpcomingMovies: (page = 1, options, region = '') =>
    requestMovieList(TMDB_ENDPOINTS.UPCOMING, { page, region }, options),
  getNowPlayingMovies: (page = 1, region = '', options) =>
    requestMovieList(TMDB_ENDPOINTS.NOW_PLAYING, { page, region }, options),

  searchMovies: (query, page = 1, options, region = '') =>
    requestMovieList(
      TMDB_ENDPOINTS.SEARCH,
      { query, page, include_adult: false, region },
      options
    ),

  getGenres: async () => {
    if (cachedGenres) return { genres: cachedGenres };
    if (inflightGenresPromise) return inflightGenresPromise;

    // Never attach a caller's AbortSignal to the shared singleton promise;
    // React StrictMode aborts the first mount signal immediately.
    inflightGenresPromise = requestTmdb(TMDB_ENDPOINTS.GENRES, {})
      .then((data) => {
        cachedGenres = Array.isArray(data?.genres) ? data.genres : [];
        return { genres: cachedGenres };
      })
      .finally(() => {
        inflightGenresPromise = null;
      });

    return inflightGenresPromise;
  },

  discoverMovies: (filters = {}, options) =>
    requestMovieList(
      TMDB_ENDPOINTS.DISCOVER,
      { include_adult: false, include_video: false, ...filters },
      options
    ),

  // Movie detail & related endpoints
  getMovieDetails: (id, options) =>
    requestTmdb(TMDB_ENDPOINTS.MOVIE_DETAILS(id), {}, options),
  getMovieCredits: (id, options) =>
    requestTmdb(TMDB_ENDPOINTS.MOVIE_CREDITS(id), {}, options),
  getSimilarMovies: (id, page = 1, options) =>
    requestMovieList(TMDB_ENDPOINTS.MOVIE_SIMILAR(id), { page }, options),
  getRecommendedMovies: (id, page = 1, options) =>
    requestMovieList(TMDB_ENDPOINTS.MOVIE_RECOMMENDATIONS(id), { page }, options),
  getMovieReviews: (id, page = 1, options) =>
    requestTmdb(TMDB_ENDPOINTS.MOVIE_REVIEWS(id), { page }, options),
  getMovieVideos: (id, options) =>
    requestTmdb(TMDB_ENDPOINTS.MOVIE_VIDEOS(id), {}, options),
  getMovieReleaseDates: (id, options) =>
    requestTmdb(TMDB_ENDPOINTS.MOVIE_RELEASE_DATES(id), {}, options),
  getWatchProviders: (id, options) =>
    requestTmdb(TMDB_ENDPOINTS.MOVIE_WATCH_PROVIDERS(id), {}, options),
  getMovieImages: (id, options) =>
    requestTmdb(
      TMDB_ENDPOINTS.MOVIE_IMAGES(id),
      { include_image_language: 'en,null' },
      options
    ),

  // Actor / Director filmography (strictly movie credits)
  getPersonDetails: (id, options) =>
    requestTmdb(TMDB_ENDPOINTS.PERSON_DETAILS(id), {}, options),
  getPersonMovieCredits: async (id, options) => {
    const data = await requestTmdb(
      TMDB_ENDPOINTS.PERSON_MOVIE_CREDITS(id),
      {},
      options
    );
    return {
      ...data,
      cast: ensureMovieOnly(data?.cast || []),
      crew: ensureMovieOnly(data?.crew || []),
    };
  },
};

export default tmdbService;
