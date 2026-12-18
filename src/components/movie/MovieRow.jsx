import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHeader } from '../common/SectionHeader';
import { MovieRowSkeleton } from '../common/Skeletons';
import { MovieCard } from './MovieCard';

/**
 * Reusable horizontal carousel row for movie sections (Home & Movie Details).
 */
export function MovieRow({
  title,
  subtitle,
  movies = [],
  isLoading = false,
  actionLabel,
  actionTo,
  accent = 'red',
  skeletonCount = 6,
  emptyContent = null,
}) {
  const scrollRef = useRef(null);

  const scrollByAmount = (direction) => {
    const container = scrollRef.current;
    if (!container) return;
    const distance = Math.max(container.clientWidth * 0.78, 320);
    container.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <SectionHeader
            title={title}
            subtitle={subtitle}
            actionLabel={actionLabel}
            actionTo={actionTo}
            accent={accent}
          />
        </div>

        {!isLoading && movies.length > 0 && (
          <div className="mb-6 hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`Scroll ${title} left`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-gold/50 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`Scroll ${title} right`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-gold/50 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <MovieRowSkeleton count={skeletonCount} />
      ) : movies.length > 0 ? (
        <div
          ref={scrollRef}
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2"
        >
          {movies.map((movie) => (
            <div
              key={movie.id}
              className="w-[165px] shrink-0 snap-start sm:w-[190px] md:w-[205px] lg:w-[215px]"
            >
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      ) : (
        emptyContent
      )}
    </section>
  );
}

export default MovieRow;
