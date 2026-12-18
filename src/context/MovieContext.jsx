import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  MAX_COMPARE_MOVIES,
  MAX_RECENTLY_VIEWED,
  STORAGE_KEYS,
} from '../utils/constants';
import { readStorage, writeStorage } from '../utils/storage';
import { computeGenreStats } from '../utils/recommendations';
import { isTmdbConfigured, tmdbService } from '../services/tmdbService';

export const MovieContext = createContext(null);

function normalizeMovieRecord(movie) {
  return {
    id: movie.id,
    title: movie.title || movie.name || 'Untitled',
    poster_path: movie.poster_path || null,
    backdrop_path: movie.backdrop_path || null,
    release_date: movie.release_date || '',
    vote_average: Number(movie.vote_average) || 0,
    vote_count: Number(movie.vote_count) || 0,
    popularity: Number(movie.popularity) || 0,
    runtime: Number(movie.runtime) || 0,
    overview: movie.overview || '',
    original_language: movie.original_language || '',
    genre_ids: Array.isArray(movie.genre_ids)
      ? movie.genre_ids
      : Array.isArray(movie.genres)
      ? movie.genres.map((g) => g.id)
      : [],
    genres: Array.isArray(movie.genres) ? movie.genres : [],
    addedAt: movie.addedAt || new Date().toISOString(),
  };
}

export function MovieProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() =>
    readStorage(STORAGE_KEYS.WATCHLIST, [])
  );
  const [watched, setWatched] = useState(() =>
    readStorage(STORAGE_KEYS.WATCHED, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    readStorage(STORAGE_KEYS.RECENTLY_VIEWED, [])
  );
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.FAVORITES, [])
  );
  const [localReviews, setLocalReviews] = useState(() =>
    readStorage(STORAGE_KEYS.LOCAL_REVIEWS, {})
  );
  const [compareList, setCompareList] = useState(() =>
    readStorage(STORAGE_KEYS.COMPARE, [])
  );
  const [selectedRegion, setSelectedRegion] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.SELECTED_REGION, 'IN');
    return typeof stored === 'string' && stored.length === 2 ? stored : 'IN';
  });

  const [genreLookup, setGenreLookup] = useState({});
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WATCHLIST, watchlist);
  }, [watchlist]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WATCHED, watched);
  }, [watched]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.RECENTLY_VIEWED, recentlyViewed);
  }, [recentlyViewed]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LOCAL_REVIEWS, localReviews);
  }, [localReviews]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.COMPARE, compareList);
  }, [compareList]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SELECTED_REGION, selectedRegion);
  }, [selectedRegion]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Preload TMDB genre list once when API key is configured
  useEffect(() => {
    if (!isTmdbConfigured()) return undefined;
    let active = true;

    tmdbService
      .getGenres()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.genres) && data.genres.length > 0) {
          setGenreLookup((prev) => {
            const next = { ...prev };
            data.genres.forEach((genre) => {
              if (genre?.id != null && genre?.name) {
                next[genre.id] = genre.name;
              }
            });
            return next;
          });
        }
      })
      .catch(() => {
        // Non-fatal: individual pages display API errors cleanly.
      });

    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message, variant = 'info') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, variant });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Watchlist & Watched
  const isInWatchlist = useCallback(
    (movieId) => watchlist.some((item) => item.id === movieId),
    [watchlist]
  );

  const isWatched = useCallback(
    (movieId) => watched.some((item) => item.id === movieId),
    [watched]
  );

  const addToWatchlist = useCallback(
    (movie) => {
      if (!movie?.id) return;
      const record = normalizeMovieRecord(movie);
      setWatchlist((prev) => {
        if (prev.some((item) => item.id === record.id)) return prev;
        return [record, ...prev];
      });
      setWatched((prev) => prev.filter((item) => item.id !== record.id));
      showToast(`Added "${record.title}" to Watchlist`, 'gold');
    },
    [showToast]
  );

  const removeFromWatchlist = useCallback(
    (movieId) => {
      const target = watchlist.find((item) => item.id === movieId);
      setWatchlist((prev) => prev.filter((item) => item.id !== movieId));
      if (target) {
        showToast(`Removed "${target.title}" from Watchlist`, 'info');
      }
    },
    [watchlist, showToast]
  );

  const toggleWatchlist = useCallback(
    (movie) => {
      if (!movie?.id) return;
      if (isInWatchlist(movie.id)) {
        removeFromWatchlist(movie.id);
      } else {
        addToWatchlist(movie);
      }
    },
    [isInWatchlist, removeFromWatchlist, addToWatchlist]
  );

  const markAsWatched = useCallback(
    (movie) => {
      if (!movie?.id) return;
      const record = normalizeMovieRecord({
        ...movie,
        watchedAt: new Date().toISOString(),
      });
      setWatched((prev) => {
        if (prev.some((item) => item.id === record.id)) return prev;
        return [{ ...record, watchedAt: new Date().toISOString() }, ...prev];
      });
      setWatchlist((prev) => prev.filter((item) => item.id !== record.id));
      showToast(`Marked "${record.title}" as Watched`, 'success');
    },
    [showToast]
  );

  const removeFromWatched = useCallback(
    (movieId) => {
      const target = watched.find((item) => item.id === movieId);
      setWatched((prev) => prev.filter((item) => item.id !== movieId));
      if (target) {
        showToast(`Removed "${target.title}" from Watched`, 'info');
      }
    },
    [watched, showToast]
  );

  const moveToWatchlist = useCallback(
    (movie) => {
      if (!movie?.id) return;
      setWatched((prev) => prev.filter((item) => item.id !== movie.id));
      setWatchlist((prev) => {
        if (prev.some((item) => item.id === movie.id)) return prev;
        return [normalizeMovieRecord(movie), ...prev];
      });
      showToast(`Moved "${movie.title}" back to Watchlist`, 'gold');
    },
    [showToast]
  );

  // Favorites
  const isFavorite = useCallback(
    (movieId) => favorites.some((item) => item.id === movieId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (movie) => {
      if (!movie?.id) return;
      const exists = favorites.some((item) => item.id === movie.id);
      if (exists) {
        setFavorites((prev) => prev.filter((item) => item.id !== movie.id));
        showToast(`Removed "${movie.title}" from Favorites`, 'info');
      } else {
        const record = normalizeMovieRecord(movie);
        setFavorites((prev) => [record, ...prev]);
        showToast(`Added "${record.title}" to Favorites`, 'gold');
      }
    },
    [favorites, showToast]
  );

  const removeFromFavorites = useCallback(
    (movieId) => {
      const target = favorites.find((item) => item.id === movieId);
      setFavorites((prev) => prev.filter((item) => item.id !== movieId));
      if (target) {
        showToast(`Removed "${target.title}" from Favorites`, 'info');
      }
    },
    [favorites, showToast]
  );

  // Compare list (up to 3 movies)
  const isInCompare = useCallback(
    (movieId) => compareList.some((item) => item.id === movieId),
    [compareList]
  );

  const toggleCompare = useCallback(
    (movie) => {
      if (!movie?.id) return;
      if (compareList.some((item) => item.id === movie.id)) {
        setCompareList((prev) => prev.filter((item) => item.id !== movie.id));
        showToast(`Removed "${movie.title}" from Compare`, 'info');
        return;
      }
      if (compareList.length >= MAX_COMPARE_MOVIES) {
        showToast(
          `Compare holds up to ${MAX_COMPARE_MOVIES} movies. Remove one first.`,
          'info'
        );
        return;
      }
      const record = normalizeMovieRecord(movie);
      setCompareList((prev) => [...prev, record]);
      showToast(`Added "${record.title}" to Compare`, 'gold');
    },
    [compareList, showToast]
  );

  const removeFromCompare = useCallback((movieId) => {
    setCompareList((prev) => prev.filter((item) => item.id !== movieId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareList([]);
  }, []);

  // Local personal reviews (CRUD persisted in LocalStorage)
  const getLocalReviews = useCallback(
    (movieId) => {
      const key = String(movieId);
      return Array.isArray(localReviews?.[key]) ? localReviews[key] : [];
    },
    [localReviews]
  );

  const addLocalReview = useCallback(
    (movieId, { rating, text, movieTitle = '' }) => {
      const key = String(movieId);
      const entry = {
        id: `lr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        movieId: Number(movieId),
        movieTitle,
        rating: Math.max(1, Math.min(5, Number(rating) || 1)),
        text: String(text || '').trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setLocalReviews((prev) => {
        const existing = Array.isArray(prev?.[key]) ? prev[key] : [];
        return {
          ...prev,
          [key]: [entry, ...existing],
        };
      });
      showToast('Saved your personal review locally', 'success');
      return entry;
    },
    [showToast]
  );

  const updateLocalReview = useCallback(
    (movieId, reviewId, { rating, text }) => {
      const key = String(movieId);
      setLocalReviews((prev) => {
        const existing = Array.isArray(prev?.[key]) ? prev[key] : [];
        return {
          ...prev,
          [key]: existing.map((item) =>
            item.id === reviewId
              ? {
                  ...item,
                  rating: Math.max(1, Math.min(5, Number(rating) || 1)),
                  text: String(text || '').trim(),
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        };
      });
      showToast('Updated your personal review', 'gold');
    },
    [showToast]
  );

  const deleteLocalReview = useCallback(
    (movieId, reviewId) => {
      const key = String(movieId);
      setLocalReviews((prev) => {
        const existing = Array.isArray(prev?.[key]) ? prev[key] : [];
        const filtered = existing.filter((item) => item.id !== reviewId);
        const next = { ...prev };
        if (filtered.length > 0) {
          next[key] = filtered;
        } else {
          delete next[key];
        }
        return next;
      });
      showToast('Deleted personal review', 'info');
    },
    [showToast]
  );

  // Recently viewed
  const addRecentlyViewed = useCallback((movie) => {
    if (!movie?.id) return;
    const record = normalizeMovieRecord(movie);
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item.id !== record.id);
      return [record, ...filtered].slice(0, MAX_RECENTLY_VIEWED);
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
  }, []);

  const registerGenres = useCallback((genres = []) => {
    if (!Array.isArray(genres) || genres.length === 0) return;
    setGenreLookup((prev) => {
      const next = { ...prev };
      genres.forEach((genre) => {
        if (genre?.id != null && genre?.name) {
          next[genre.id] = genre.name;
        }
      });
      return next;
    });
  }, []);

  const totalLocalReviews = useMemo(() => {
    return Object.values(localReviews || {}).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );
  }, [localReviews]);

  const watchedStats = useMemo(() => {
    const totalWatched = watched.length;
    const ratedMovies = watched.filter((m) => Number(m.vote_average) > 0);
    const averageRating =
      ratedMovies.length > 0
        ? ratedMovies.reduce((sum, m) => sum + Number(m.vote_average), 0) /
          ratedMovies.length
        : 0;
    const totalRuntimeMinutes = watched.reduce(
      (sum, m) => sum + (Number(m.runtime) || 0),
      0
    );
    const genreStats = computeGenreStats(watched, genreLookup);

    // Personal watched rating distribution (TMDB 0–10 grouped cleanly)
    const ratingBuckets = [
      { label: '0–4', min: 0, max: 4.99, count: 0 },
      { label: '5–6', min: 5, max: 6.49, count: 0 },
      { label: '6.5–7.4', min: 6.5, max: 7.49, count: 0 },
      { label: '7.5–8.4', min: 7.5, max: 8.49, count: 0 },
      { label: '8.5–10', min: 8.5, max: 10.01, count: 0 },
    ];
    ratedMovies.forEach((m) => {
      const score = Number(m.vote_average);
      const bucket = ratingBuckets.find((b) => score >= b.min && score <= b.max);
      if (bucket) bucket.count += 1;
    });

    // Decade breakdown
    const decadeMap = new Map();
    watched.forEach((m) => {
      if (!m.release_date) return;
      const year = Number(String(m.release_date).slice(0, 4));
      if (!year || Number.isNaN(year)) return;
      const decade = `${Math.floor(year / 10) * 10}s`;
      decadeMap.set(decade, (decadeMap.get(decade) || 0) + 1);
    });
    const decadeStats = Array.from(decadeMap.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([decade, count]) => ({
        decade,
        count,
        percentage: totalWatched > 0 ? Math.round((count / totalWatched) * 100) : 0,
      }));

    return {
      totalWatched,
      averageRating,
      totalRuntimeMinutes,
      topGenre: genreStats[0] || null,
      genreStats,
      ratingBuckets,
      decadeStats,
      favoritesCount: favorites.length,
      localReviewsCount: totalLocalReviews,
    };
  }, [watched, genreLookup, favorites.length, totalLocalReviews]);

  const value = useMemo(
    () => ({
      watchlist,
      watched,
      recentlyViewed,
      favorites,
      localReviews,
      totalLocalReviews,
      compareList,
      selectedRegion,
      setSelectedRegion,
      genreLookup,
      watchedStats,
      toast,
      dismissToast,
      showToast,
      isInWatchlist,
      isWatched,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      markAsWatched,
      removeFromWatched,
      moveToWatchlist,
      isFavorite,
      toggleFavorite,
      removeFromFavorites,
      isInCompare,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      getLocalReviews,
      addLocalReview,
      updateLocalReview,
      deleteLocalReview,
      addRecentlyViewed,
      clearRecentlyViewed,
      registerGenres,
    }),
    [
      watchlist,
      watched,
      recentlyViewed,
      favorites,
      localReviews,
      totalLocalReviews,
      compareList,
      selectedRegion,
      genreLookup,
      watchedStats,
      toast,
      dismissToast,
      showToast,
      isInWatchlist,
      isWatched,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      markAsWatched,
      removeFromWatched,
      moveToWatchlist,
      isFavorite,
      toggleFavorite,
      removeFromFavorites,
      isInCompare,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      getLocalReviews,
      addLocalReview,
      updateLocalReview,
      deleteLocalReview,
      addRecentlyViewed,
      clearRecentlyViewed,
      registerGenres,
    ]
  );

  return (
    <MovieContext.Provider value={value}>{children}</MovieContext.Provider>
  );
}
