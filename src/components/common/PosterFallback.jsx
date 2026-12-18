import { Film } from 'lucide-react';

export function PosterFallback({ title = 'No Poster', className = '' }) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1b1b24] via-[#121218] to-[#0d0d12] p-4 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04]">
        <Film className="h-5 w-5 text-cinema-gold/75" />
      </div>
      <p className="line-clamp-3 font-heading text-xs font-medium text-zinc-400">
        {title}
      </p>
    </div>
  );
}

export default PosterFallback;
