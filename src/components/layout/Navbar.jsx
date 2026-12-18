import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Film,
  Heart,
  Menu,
  Scale,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import { NAV_LINKS, TOOL_LINKS } from '../../utils/constants';
import { useMovies } from '../../hooks/useMovies';
import { useScrolled } from '../../hooks/useScrolled';
import { SearchOverlay } from '../common/SearchOverlay';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { watchlist, watched, favorites, compareList } = useMovies();
  const isScrolled = useScrolled(16);
  const location = useLocation();

  const counts = {
    watchlist: watchlist.length,
    watched: watched.length,
    favorites: favorites.length,
    compare: compareList.length,
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'border-b border-white/[0.08] bg-cinema-bg/90 shadow-cinema-nav backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-cinema-bg/95 via-cinema-bg/75 to-transparent backdrop-blur-md'
        }`}
      >
        <div className="cinema-container flex h-[72px] items-center justify-between gap-3">
          {/* Brand */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="CineScope Home"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cinema-gold/40 bg-gradient-to-br from-cinema-red/25 via-cinema-elevated to-cinema-gold/15 shadow-cinema-card transition-transform duration-200 group-hover:scale-105">
              <Film className="h-[18px] w-[18px] text-cinema-gold" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-2xl tracking-[0.06em] text-white">
                CINE<span className="text-cinema-red">SCOPE</span>
              </span>
              <span className="text-[9px] font-medium uppercase tracking-[0.26em] text-cinema-subtle">
                Cinema Engine
              </span>
            </div>
          </Link>

          {/* Desktop Primary Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 xl:flex"
          >
            {NAV_LINKS.map((link) => {
              const count = link.badgeKey ? counts[link.badgeKey] : 0;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  className={({ isActive }) =>
                    `relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-cinema-red text-white shadow-cinema-glow-red'
                        : 'text-cinema-muted hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                >
                  <span>{link.label}</span>
                  {count > 0 && (
                    <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-cinema-gold/95 px-1.5 py-0.5 text-[10px] font-bold leading-none text-zinc-950">
                      {count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Tablet Compact Nav (lg–xl) */}
          <nav
            aria-label="Compact primary navigation"
            className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 lg:flex xl:hidden"
          >
            {NAV_LINKS.slice(0, 5).map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-cinema-red text-white shadow-cinema-glow-red'
                      : 'text-cinema-muted hover:bg-white/[0.06] hover:text-white'
                  }`
                }
              >
                <span>{link.label}</span>
              </NavLink>
            ))}
            <NavLink
              to="/watchlist"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-cinema-red text-white'
                    : 'text-cinema-muted hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              <span>Lists</span>
              {counts.watchlist > 0 && (
                <span className="inline-flex min-w-[16px] items-center justify-center rounded-full bg-cinema-gold px-1 py-0.5 text-[9px] font-bold leading-none text-zinc-950">
                  {counts.watchlist}
                </span>
              )}
            </NavLink>
          </nav>

          {/* Right Tools: Search Overlay, Favorites, Compare, Picker, Mobile Menu */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open movie search"
              className="group flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-cinema-elevated/80 px-3 py-2 text-sm text-cinema-muted transition-colors hover:border-cinema-gold/55 hover:text-white sm:px-4"
            >
              <Search className="h-4 w-4 text-cinema-gold" />
              <span className="hidden text-xs sm:inline">Search movies...</span>
              <kbd className="hidden rounded border border-white/[0.12] bg-black/40 px-1.5 py-0.5 text-[10px] font-medium text-cinema-subtle md:inline">
                Ctrl K
              </kbd>
            </button>

            <Link
              to="/favorites"
              title="Favorite Movies"
              aria-label="Favorite Movies"
              className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-red/55 hover:text-red-300 sm:flex"
            >
              <Heart className="h-4 w-4" />
              {counts.favorites > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cinema-red px-1 text-[9px] font-bold text-white">
                  {counts.favorites}
                </span>
              )}
            </Link>

            <Link
              to="/compare"
              title="Compare Movies"
              aria-label="Compare Movies"
              className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-gold/55 hover:text-cinema-gold sm:flex"
            >
              <Scale className="h-4 w-4" />
              {counts.compare > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cinema-gold px-1 text-[9px] font-bold text-zinc-950">
                  {counts.compare}
                </span>
              )}
            </Link>

            <Link
              to="/picker"
              title="Random Movie Picker"
              aria-label="Random Movie Picker"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-300 transition-colors hover:border-cinema-gold/55 hover:text-cinema-gold sm:flex"
            >
              <Shuffle className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-cinema-elevated/80 text-zinc-200 transition-colors hover:border-cinema-gold/50 hover:text-white xl:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-x-0 top-[72px] z-40 h-[calc(100vh-72px)] bg-black/75 backdrop-blur-sm xl:hidden"
            >
              <motion.div
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="max-h-[calc(100vh-88px)] overflow-y-auto border-b border-white/[0.08] bg-cinema-surface/[0.98] px-4 py-5 shadow-cinema-nav"
              >
                <nav aria-label="Mobile navigation" className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {NAV_LINKS.map((link) => {
                    const count = link.badgeKey ? counts[link.badgeKey] : 0;
                    return (
                      <NavLink
                        key={link.path}
                        to={link.path}
                        end={link.path === '/'}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                            isActive
                              ? 'border-cinema-red/40 bg-cinema-red/20 text-white'
                              : 'border-transparent text-cinema-muted hover:bg-white/[0.05] hover:text-white'
                          }`
                        }
                      >
                        <span>{link.label}</span>
                        {count > 0 && (
                          <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-cinema-gold px-2 py-0.5 text-xs font-bold text-zinc-950">
                            {count}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </nav>

                <div className="mt-4 border-t border-white/[0.08] pt-4">
                  <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cinema-subtle">
                    Tools &amp; Library
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {TOOL_LINKS.map((link) => {
                      const count = link.badgeKey ? counts[link.badgeKey] : 0;
                      return (
                        <NavLink
                          key={link.path}
                          to={link.path}
                          className={({ isActive }) =>
                            `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-cinema-gold/15 text-cinema-gold'
                                : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                            }`
                          }
                        >
                          <span>{link.label}</span>
                          {count > 0 && (
                            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-white/[0.12] px-1.5 py-0.5 text-[11px] font-bold text-cinema-gold">
                              {count}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
              <button
                type="button"
                aria-label="Dismiss navigation backdrop"
                className="h-full w-full cursor-default"
                onClick={() => setMobileMenuOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export default Navbar;
