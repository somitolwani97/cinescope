import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Film, Loader2, Search, Star, X } from 'lucide-react';
import { isTmdbConfigured, tmdbService } from '../../services/tmdbService';
import { useDebounce } from '../../hooks/useDebounce';
import {
  formatRating,
  getPosterUrl,
  getReleaseYear,
} from '../../utils/formatters';

export function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(query, 280);
  const apiReady = isTmdbConfigured();

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSuggestions([]);
      setError(null);
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!isOpen || !trimmed || !apiReady) {
      setSuggestions([]);
      setIsLoading(false);
      setError(null);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    tmdbService
      .searchMovies(trimmed, 1, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSuggestions((data?.results || []).slice(0, 7));
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to fetch suggestions.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery, isOpen, apiReady]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    onClose();
    if (trimmed) {
      navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 backdrop-blur-md sm:pt-24"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search movies"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/[0.12] bg-cinema-surface/95 shadow-cinema-nav"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4"
            >
              <Search className="h-5 w-5 shrink-0 text-cinema-gold" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search any movie title..."
                className="flex-1 bg-transparent text-base text-white placeholder:text-cinema-subtle focus:outline-none sm:text-lg"
              />
              {isLoading && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cinema-gold" />
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search overlay"
                className="rounded-full p-1.5 text-cinema-muted transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!apiReady && (
                <p className="px-3 py-6 text-center text-sm text-cinema-muted">
                  Configure <code className="text-cinema-gold">VITE_TMDB_API_KEY</code>{' '}
                  in <code className="text-cinema-gold">.env</code> for live search suggestions.
                </p>
              )}

              {apiReady && !query.trim() && (
                <div className="space-y-3 px-3 py-5 text-center">
                  <p className="text-sm text-cinema-muted">
                    Start typing to see instant movie suggestions.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[
                      { label: 'Explore by Country', to: '/countries' },
                      { label: '2027 Release Calendar', to: '/releases' },
                      { label: 'Genre Explorer', to: '/genres' },
                      { label: 'Random Movie Picker', to: '/picker' },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={onClose}
                        className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-cinema-gold/50 hover:text-cinema-gold"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {apiReady && error && (
                <p className="px-3 py-5 text-center text-sm text-red-300">
                  {error}
                </p>
              )}

              {apiReady &&
                query.trim() &&
                !isLoading &&
                !error &&
                suggestions.length === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-cinema-muted">
                    No movie suggestions found for &ldquo;{query.trim()}&rdquo;.
                  </p>
                )}

              {suggestions.length > 0 && (
                <ul className="space-y-1">
                  {suggestions.map((movie) => {
                    const poster = getPosterUrl(movie.poster_path, 'w185');
                    return (
                      <li key={movie.id}>
                        <Link
                          to={`/movie/${movie.id}`}
                          onClick={onClose}
                          className="group flex items-center gap-3.5 rounded-2xl p-2 transition-colors hover:bg-white/[0.06]"
                        >
                          <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-cinema-elevated">
                            {poster ? (
                              <img
                                src={poster}
                                alt={movie.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-cinema-subtle">
                                <Film className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-heading text-sm font-semibold text-white transition-colors group-hover:text-cinema-gold">
                              {movie.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2.5 text-xs text-cinema-muted">
                              <span>{getReleaseYear(movie.release_date)}</span>
                              <span className="inline-flex items-center gap-1 text-cinema-gold">
                                <Star className="h-3 w-3 fill-cinema-gold" />
                                {formatRating(Number(movie.vote_average))}
                              </span>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-cinema-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-cinema-gold" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {query.trim() && (
                <div className="mt-2 border-t border-white/[0.08] pt-2">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-cinema-gold transition-colors hover:bg-cinema-gold/10"
                  >
                    <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SearchOverlay;
