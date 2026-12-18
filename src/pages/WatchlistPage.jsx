import { Bookmark, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { MovieGrid } from '../components/movie/MovieGrid';

export function WatchlistPage() {
  const { watchlist } = useMovies();

  return (
    <div className="cinema-container space-y-8 pb-10 pt-8 sm:pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge label="Saved Queue" tone="gold" className="mb-3" />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            My Watchlist
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
            Movies you plan to watch next. Everything is saved automatically to
            your browser&apos;s LocalStorage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/[0.1] bg-cinema-surface px-4 py-2 text-sm">
            <span className="font-semibold text-cinema-gold">
              {watchlist.length}
            </span>{' '}
            <span className="text-cinema-muted">
              {watchlist.length === 1 ? 'movie saved' : 'movies saved'}
            </span>
          </div>

          <Link to="/explore">
            <Button variant="secondary" size="sm">
              <Compass className="h-4 w-4 text-cinema-gold" />
              <span>Discover More</span>
            </Button>
          </Link>
        </div>
      </div>

      <MovieGrid
        movies={watchlist}
        mode="watchlist"
        emptyContent={
          <EmptyState
            icon={Bookmark}
            title="Your watchlist is empty"
            description="When you discover a movie you want to watch later, save it here to keep track of it. You can mark titles as watched or remove them anytime."
            actionLabel="Explore Movies"
            actionTo="/explore"
            secondaryActionLabel="View Watched"
            secondaryActionTo="/watched"
          />
        }
      />
    </div>
  );
}

export default WatchlistPage;
