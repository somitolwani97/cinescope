import { Compass, Film, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';

export function NotFoundPage() {
  return (
    <div className="cinema-container flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-cinema-red/30 bg-cinema-red-soft shadow-cinema-glow-red">
        <Film className="h-9 w-9 text-cinema-red" />
      </div>
      <p className="font-display text-7xl tracking-wider text-white sm:text-8xl">
        404
      </p>
      <h1 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
        Scene Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-cinema-muted">
        The reel you&apos;re looking for doesn&apos;t exist or may have moved.
        Head back to the lobby to keep discovering great cinema.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="primary">
            <Home className="h-4 w-4" />
            <span>Go Home</span>
          </Button>
        </Link>
        <Link to="/explore">
          <Button variant="secondary">
            <Compass className="h-4 w-4 text-cinema-gold" />
            <span>Explore Movies</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
