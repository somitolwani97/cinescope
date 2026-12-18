import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { COUNTRIES } from '../../utils/constants';

/**
 * Searchable country selector for India, USA, South Korea, Japan, UK, France,
 * China, Spain, Germany, and Italy.
 */
export function CountrySelector({
  value = 'IN',
  onChange,
  includeAll = false,
  allLabel = 'All Countries',
  label = '',
  className = '',
  compact = false,
  align = 'left',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selectedCountry = useMemo(
    () => COUNTRIES.find((c) => c.code === value) || null,
    [value]
  );

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.native.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  const handleSelect = (code) => {
    onChange?.(code);
    setOpen(false);
    setQuery('');
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative ${open ? 'z-50' : 'z-10'} ${className}`}
    >
      {label && (
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
          {label}
        </span>
      )}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border border-white/[0.12] bg-cinema-elevated/90 text-left text-sm text-cinema-text transition-colors hover:border-cinema-gold/50 focus:border-cinema-gold/70 ${
          compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-cinema-gold" />
          {selectedCountry ? (
            <span className="flex min-w-0 items-center gap-2 truncate">
              <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-cinema-gold">
                {selectedCountry.code}
              </span>
              <span className="truncate font-medium">{selectedCountry.name}</span>
            </span>
          ) : (
            <span className="truncate text-zinc-200">{allLabel}</span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-cinema-subtle transition-transform duration-200 ${
            open ? 'rotate-180 text-cinema-gold' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={`absolute z-50 mt-2 w-full min-w-[220px] sm:w-[270px] overflow-hidden rounded-2xl border border-white/[0.14] bg-[#14141b] shadow-cinema-nav ring-1 ring-black/60 ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="relative border-b border-white/[0.08] p-2.5">
              <Search className="pointer-events-none absolute left-5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cinema-subtle" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search country..."
                aria-label="Search country"
                className="w-full rounded-lg border border-white/[0.08] bg-black/40 py-1.5 pl-8 pr-8 text-xs text-white placeholder:text-cinema-subtle focus:border-cinema-gold/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear country search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-cinema-subtle hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <ul
              role="listbox"
              className="max-h-64 overflow-y-auto p-1.5 text-sm"
            >
              {includeAll && !query.trim() && (
                <li>
                  <button
                    type="button"
                    role="option"
                    aria-selected={!value}
                    onClick={() => handleSelect('')}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors sm:text-sm ${
                      !value
                        ? 'bg-cinema-gold/15 text-cinema-gold'
                        : 'text-zinc-200 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{allLabel}</span>
                    {!value && <Check className="h-4 w-4" />}
                  </button>
                </li>
              )}

              {filteredCountries.length === 0 ? (
                <li className="px-3 py-4 text-center text-xs text-cinema-subtle">
                  No matching countries found.
                </li>
              ) : (
                filteredCountries.map((country) => {
                  const isSelected = country.code === value;
                  return (
                    <li key={country.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(country.code)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors sm:text-sm ${
                          isSelected
                            ? 'bg-cinema-gold/15 text-cinema-gold'
                            : 'text-zinc-200 hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span className="inline-flex w-7 justify-center rounded bg-white/[0.07] px-1 py-0.5 text-[10px] font-bold tracking-wider text-zinc-300">
                            {country.code}
                          </span>
                          <span className="truncate">{country.name}</span>
                          {country.native !== country.name && (
                            <span className="hidden truncate text-[11px] text-cinema-subtle sm:inline">
                              {country.native}
                            </span>
                          )}
                        </span>
                        {isSelected && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CountrySelector;
