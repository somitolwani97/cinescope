import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import { NAV_LINKS, TOOL_LINKS } from '../../utils/constants';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#060608]">
      <div className="cinema-container py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cinema-gold/40 bg-gradient-to-br from-cinema-red/25 via-cinema-elevated to-cinema-gold/15">
                <Film className="h-[18px] w-[18px] text-cinema-gold" />
              </span>
              <span className="font-display text-2xl tracking-[0.06em] text-white">
                CINE<span className="text-cinema-red">SCOPE</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cinema-muted">
              A modern movie discovery and recommendation platform designed to
              explore cinema, curate your watchlist, track viewing stats, and
              uncover tailored picks based on your taste.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">
              Navigate
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-cinema-muted transition-colors hover:text-cinema-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools & Library */}
          <div className="md:col-span-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">
              Library &amp; Tools
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {TOOL_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-cinema-muted transition-colors hover:text-cinema-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-cinema-subtle sm:flex-row sm:items-center">
          <p>© {currentYear} CineScope. All rights reserved.</p>
          <p>
            Discover, compare, and curate cinema —{' '}
            <Link to="/about" className="text-cinema-muted hover:text-cinema-gold">
              About &amp; Credits
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
