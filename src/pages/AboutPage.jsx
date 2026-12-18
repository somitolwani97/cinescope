import { Code2, Database, ExternalLink, Film, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TMDB_ATTRIBUTION } from '../utils/constants';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';

const STACK = [
  'React 19',
  'Vite',
  'JavaScript (ES Modules)',
  'Tailwind CSS',
  'React Router',
  'Lucide React',
  'React Context API',
  'Browser LocalStorage',
  'TMDB REST API',
];

export function AboutPage() {
  return (
    <div className="cinema-container space-y-10 pb-10 pt-8 sm:pt-10">
      <div className="max-w-3xl">
        <StatusBadge label="About & Credits" tone="gold" className="mb-3" />
        <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          About CineScope
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cinema-muted sm:text-base">
          CineScope is a modern client-side movie discovery and recommendation
          platform built to provide a premium cinematic browsing experience
          without requiring a backend server, database, or user authentication.
        </p>
      </div>

      {/* Official TMDB Attribution Card */}
      <section className="glass-surface rounded-3xl border-cinema-gold/25 p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center rounded-lg bg-[#01b4e4]/15 px-3 py-1 text-xs font-extrabold tracking-widest text-[#58d2f0]">
              TMDB ATTRIBUTION
            </div>
            <h2 className="font-heading text-2xl font-bold text-white">
              Powered by {TMDB_ATTRIBUTION.name}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">
              {TMDB_ATTRIBUTION.notice} All film titles, overviews, release
              dates, ratings, cast credits, posters, and backdrop imagery are
              sourced via the TMDB v3 REST API and image CDN.
            </p>
          </div>

          <a
            href={TMDB_ATTRIBUTION.url}
            target="_blank"
            rel="noreferrer"
            className="shrink-0"
          >
            <Button variant="gold">
              <span>Visit TMDB</span>
              <ExternalLink className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="glass-surface rounded-2xl p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cinema-red-soft text-cinema-red">
            <Film className="h-5 w-5" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-white">
            Modular Architecture
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-cinema-muted">
            Separated into reusable components, page routes, centralized API
            services, React Context state, custom hooks, and pure utilities.
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cinema-gold-soft text-cinema-gold">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-white">
            Smart Recommendations
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-cinema-muted">
            Analyzes your watched genre frequencies, excludes already tracked
            films, and ranks new candidates by TMDB rating and popularity.
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Database className="h-5 w-5" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-white">
            Local Persistence
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-cinema-muted">
            Watchlist, watched history, and recently viewed movies stay synced
            in browser LocalStorage with automatic duplicate prevention.
          </p>
        </div>
      </section>

      {/* Tech Stack + Env Setup */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-cinema-gold" />
            <h2 className="font-heading text-lg font-semibold text-white">
              Technology Stack
            </h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {STACK.map((item) => (
              <span
                key={item}
                className="rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <h2 className="font-heading text-lg font-semibold text-white">
            TMDB Environment Setup
          </h2>
          <p className="mt-2 text-sm text-cinema-muted">
            Copy <code className="rounded bg-white/[0.08] px-1.5 py-0.5 text-zinc-200">.env.example</code>{' '}
            to <code className="rounded bg-white/[0.08] px-1.5 py-0.5 text-zinc-200">.env</code>{' '}
            and supply your TMDB API key:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08] bg-black/50 p-4 text-xs text-cinema-gold">
            <code>VITE_TMDB_API_KEY=your_tmdb_api_key_here</code>
          </pre>
          <div className="mt-4">
            <Link to="/">
              <Button variant="secondary" size="sm">
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
