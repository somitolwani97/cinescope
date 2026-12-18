import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Images,
  Play,
  X,
} from 'lucide-react';
import { getBackdropUrl } from '../../utils/formatters';
import { Button } from '../common/Button';
import { SectionHeader } from '../common/SectionHeader';

/**
 * Displays TMDB movie photos/backdrops for released movies.
 * If no movie photos exist in TMDB, shows a fallback link to watch the trailer.
 */
export function MoviePhotos({
  isReleased,
  imagesPayload,
  trailer = null,
  movieTitle = '',
  onOpenTrailer,
}) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const photos = (imagesPayload?.backdrops || []).slice(0, 12);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event) => {
      if (event.key === 'Escape') setSelectedIndex(null);
      if (event.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % photos.length);
      }
      if (event.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [selectedIndex, photos.length]);

  // Only show this section for movies that have already been released
  if (!isReleased) return null;

  const trailerUrl =
    trailer?.site === 'YouTube' && trailer?.key
      ? `https://www.youtube.com/watch?v=${trailer.key}`
      : null;

  return (
    <section className="glass-surface space-y-5 rounded-3xl p-6 sm:p-8">
      <SectionHeader
        title="Movie Photos"
        subtitle={
          photos.length > 0
            ? 'Official movie stills and backdrops.'
            : 'Checking gallery availability for this released title.'
        }
        accent="red"
        className="mb-0"
      />

      {photos.length > 0 ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => {
            const thumb = getBackdropUrl(photo.file_path, 'w780');
            return (
              <motion.button
                key={photo.file_path}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: Math.min(index * 0.03, 0.2) }}
                onClick={() => setSelectedIndex(index)}
                className="group relative aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-cinema-elevated text-left"
                aria-label={`Open photo ${index + 1} for ${movieTitle}`}
              >
                <img
                  src={thumb}
                  alt={`${movieTitle} still ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/[0.08] bg-black/30 px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.1] bg-white/[0.04] text-cinema-gold">
            <Images className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-base font-semibold text-white">
              No movie photos available
            </p>
            <p className="mt-1 max-w-md text-xs text-cinema-muted sm:text-sm">
              {trailerUrl
                ? 'Jump straight to the official trailer instead.'
                : 'No official stills or trailer were found for this movie.'}
            </p>
          </div>

          {trailerUrl && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {onOpenTrailer && (
                <Button variant="primary" size="sm" onClick={onOpenTrailer}>
                  <Play className="h-4 w-4 fill-white" />
                  <span>Play Trailer</span>
                </Button>
              )}
              <a
                href={trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.16] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-cinema-gold transition-colors hover:border-cinema-gold/60 hover:bg-white/[0.1]"
              >
                <span>Open Trailer on YouTube</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedIndex !== null && photos[selectedIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={`${movieTitle} photo viewer`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-5xl"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close photo viewer"
                className="absolute -top-12 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.15] bg-black/70 text-white hover:bg-white/[0.15]"
              >
                <X className="h-4 w-4" />
              </button>

              <img
                src={getBackdropUrl(photos[selectedIndex].file_path, 'original')}
                alt={`${movieTitle} photo ${selectedIndex + 1}`}
                className="max-h-[82vh] w-full rounded-2xl border border-white/[0.12] object-contain bg-black"
              />

              {photos.length > 1 && (
                <div className="mt-3 flex items-center justify-between text-xs text-zinc-300">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (prev) => (prev - 1 + photos.length) % photos.length
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-black/60 px-3 py-1.5 hover:border-cinema-gold/50 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <span>
                    {selectedIndex + 1} / {photos.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((prev) => (prev + 1) % photos.length)
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-black/60 px-3 py-1.5 hover:border-cinema-gold/50 hover:text-white"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default MoviePhotos;
