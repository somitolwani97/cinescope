import { MovieCard } from './MovieCard';
import { MovieCardSkeleton } from '../common/Skeletons';

/**
 * Responsive movie grid shared by Explore, Countries, Releases, Genres,
 * Watchlist, Watched, and Favorites pages.
 */
export function MovieGrid({
  movies = [],
  mode = 'default',
  isLoading = false,
  skeletonCount = 10,
  showReleaseStatus = false,
  showCountdown = false,
  showFullDate = false,
  emptyContent = null,
}) {
  if (isLoading && movies.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <MovieCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!isLoading && movies.length === 0) {
    return emptyContent;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          mode={mode}
          showReleaseStatus={showReleaseStatus}
          showCountdown={showCountdown}
          showFullDate={showFullDate}
        />
      ))}
    </div>
  );
}

export default MovieGrid;
