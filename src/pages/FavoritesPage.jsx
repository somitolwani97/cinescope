import { Compass, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMovies } from '../hooks/useMovies';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { MovieGrid } from '../components/movie/MovieGrid';

export function FavoritesPage() {
  const { favorites } = useMovies();

  return (
    <div className="cinema-container space-y-8 pb-12 pt-8 sm:pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <StatusBadge label="Top Picks" tone="red" className="mb-3" />
          <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Favorite Movies
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-cinema-muted sm:text-base">
            Your all-time favorite films, persisted automatically in browser
            LocalStorage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/[0.1] bg-cinema-surface px-4 py-2 text-sm">
            <span className="font-semibold text-cinema-red">
              {favorites.length}
            </span>{' '}
            <span className="text-cinema-muted">
              {favorites.length === 1 ? 'favorite' : 'favorites'}
            </span>
          </div>

          <Link to="/explore">
            <Button variant="secondary" size="sm">
              <Compass className="h-4 w-4 text-cinema-gold" />
              <span>Discover</span>
            </Button>
          </Link>
        </div>
      </div>

      <MovieGrid
        movies={favorites}
        mode="favorites"
        emptyContent={
          <EmptyState
            icon={Heart}
            title="No favorite movies yet"
            description="Tap the heart icon on any movie card or detail page to build your personal hall of fame."
            actionLabel="Explore Movies"
            actionTo="/explore"
            secondaryActionLabel="Open Watchlist"
            secondaryActionTo="/watchlist"
          />
        }
      />
    </div>
  );
}

export default FavoritesPage;
