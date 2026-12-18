import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { getProfileUrl } from '../../utils/formatters';
import { SectionHeader } from '../common/SectionHeader';

function CastCard({ person }) {
  const [imageError, setImageError] = useState(false);
  const profileUrl = !imageError
    ? getProfileUrl(person.profile_path, 'w185')
    : null;

  return (
    <Link
      to={`/person/${person.id}`}
      className="group w-[140px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/[0.07] bg-cinema-card transition-all duration-300 hover:-translate-y-1 hover:border-cinema-gold/40 sm:w-[155px]"
    >
      <div className="aspect-[2/3] w-full overflow-hidden bg-cinema-elevated">
        {profileUrl ? (
          <img
            src={profileUrl}
            alt={person.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1b1b24] to-[#0f0f14] text-cinema-subtle">
            <User className="h-9 w-9" />
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-1 font-heading text-xs font-semibold text-zinc-100 transition-colors group-hover:text-cinema-gold sm:text-sm">
          {person.name}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-cinema-muted">
          {person.character || 'Cast'}
        </p>
      </div>
    </Link>
  );
}

export function CastStrip({ cast = [] }) {
  const scrollRef = useRef(null);

  if (!Array.isArray(cast) || cast.length === 0) return null;

  const scrollByAmount = (direction) => {
    const container = scrollRef.current;
    if (!container) return;
    const distance = Math.max(container.clientWidth * 0.78, 280);
    container.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-label="Top billed cast">
      <div className="flex items-end justify-between gap-4">
        <SectionHeader
          title="Top Billed Cast"
          subtitle="Click any performer to view their complete movie filmography."
          accent="gold"
          className="mb-5 flex-1"
        />
        <div className="mb-6 hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Scroll cast left"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-gold/50 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Scroll cast right"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-gold/50 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2"
      >
        {cast.slice(0, 18).map((person) => (
          <CastCard key={person.credit_id || person.id} person={person} />
        ))}
      </div>
    </section>
  );
}

export default CastStrip;
