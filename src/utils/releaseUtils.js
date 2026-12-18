/**
 * Strict movie-only filtering, dynamic date calculations, regional release
 * parsing, and 2027 calendar grouping utilities.
 */

const PRODUCTION_STAGE_STATUSES = new Set([
  'Rumored',
  'Planned',
  'In Production',
  'Post Production',
  'Canceled',
]);

const RELEASE_TYPE_LABELS = {
  1: 'Premiere',
  2: 'Limited Theatrical',
  3: 'Theatrical',
  4: 'Digital',
  5: 'Physical',
  6: 'TV Broadcast',
};

const RELEASE_TYPE_PRIORITY = [3, 2, 4, 5, 1, 6];

/**
 * Validate strict YYYY-MM-DD date string.
 */
export function isValidReleaseDate(dateString) {
  if (typeof dateString !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;
  const parsed = new Date(`${dateString}T00:00:00`);
  return !Number.isNaN(parsed.getTime());
}

/**
 * Return today's local date in YYYY-MM-DD format.
 */
export function getTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Offset an ISO YYYY-MM-DD date by a number of days.
 */
export function addDaysIso(baseIso, days) {
  const date = new Date(`${baseIso}T00:00:00`);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Inclusive comparison for YYYY-MM-DD date strings.
 */
export function isDateInRange(dateString, startIso, endIso) {
  if (!isValidReleaseDate(dateString)) return false;
  if (startIso && dateString < startIso) return false;
  if (endIso && dateString > endIso) return false;
  return true;
}

/**
 * Ensure arrays strictly contain movies (never TV shows or people).
 */
export function ensureMovieOnly(items = []) {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => {
    if (!item || item.id == null) return false;
    if (item.media_type && item.media_type !== 'movie') return false;
    // Exclude TV-only shaped payloads when media_type is omitted
    if (!item.title && item.name && item.first_air_date && !item.release_date) {
      return false;
    }
    return true;
  });
}

/**
 * Returns true when TMDB status indicates the movie is still in production/planning.
 */
export function isProductionStage(movie) {
  if (!movie?.status) return false;
  return PRODUCTION_STAGE_STATUSES.has(movie.status);
}

/**
 * Extract regional release dates and certification from TMDB /movie/{id}/release_dates.
 * Never assumes a movie is released in the requested country just because it released elsewhere.
 */
export function getRegionalReleaseInfo(releaseDatesPayload, regionCode = 'IN') {
  const results = Array.isArray(releaseDatesPayload?.results)
    ? releaseDatesPayload.results
    : [];

  const allRegions = results
    .map((entry) => {
      const releases = Array.isArray(entry.release_dates)
        ? entry.release_dates
        : [];
      const sorted = [...releases]
        .filter((r) => isValidReleaseDate(String(r.release_date || '').slice(0, 10)))
        .sort((a, b) => {
          const pa = RELEASE_TYPE_PRIORITY.indexOf(a.type);
          const pb = RELEASE_TYPE_PRIORITY.indexOf(b.type);
          const rankA = pa === -1 ? 99 : pa;
          const rankB = pb === -1 ? 99 : pb;
          if (rankA !== rankB) return rankA - rankB;
          return String(a.release_date).localeCompare(String(b.release_date));
        });

      if (sorted.length === 0) return null;

      const best = sorted[0];
      const dateIso = String(best.release_date).slice(0, 10);
      const certEntry = sorted.find((r) => r.certification && r.certification.trim());
      return {
        iso: entry.iso_3166_1,
        releaseDate: dateIso,
        type: best.type,
        typeLabel: RELEASE_TYPE_LABELS[best.type] || 'Release',
        certification: certEntry ? certEntry.certification.trim() : '',
        isReleased: dateIso <= getTodayIso(),
        allDates: sorted.map((r) => ({
          date: String(r.release_date).slice(0, 10),
          type: r.type,
          typeLabel: RELEASE_TYPE_LABELS[r.type] || 'Release',
          certification: (r.certification || '').trim(),
          note: (r.note || '').trim(),
        })),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));

  const target = allRegions.find((entry) => entry.iso === regionCode) || null;

  return {
    regionCode,
    hasRegionalData: Boolean(target),
    releaseDate: target?.releaseDate || null,
    certification: target?.certification || '',
    typeLabel: target?.typeLabel || '',
    isReleasedInRegion: target ? target.isReleased : null,
    entries: target?.allDates || [],
    allRegions,
  };
}

/**
 * Determine accurate release status badge for a movie (optionally scoped to a region).
 */
export function getReleaseStatus(movie, regionalInfo = null) {
  const today = getTodayIso();

  if (isProductionStage(movie)) {
    return {
      code: 'unknown',
      label: movie.status || 'In Production',
      badgeLabel: 'Release Date Unknown',
      date: null,
      isReleased: false,
      isProduction: true,
    };
  }

  // If regional release info was explicitly fetched for a country:
  if (regionalInfo && regionalInfo.hasRegionalData && regionalInfo.releaseDate) {
    const isReleased = regionalInfo.releaseDate <= today;
    return {
      code: isReleased ? 'released' : 'upcoming',
      label: isReleased ? 'Released' : 'Upcoming',
      badgeLabel: isReleased ? 'Released' : 'Upcoming',
      date: regionalInfo.releaseDate,
      isReleased,
      isProduction: false,
      regional: true,
    };
  }

  // If regional release info was queried for a country and NO release exists there,
  // do NOT assume it is released in that country just because it released internationally.
  if (regionalInfo && regionalInfo.regionCode && !regionalInfo.hasRegionalData) {
    const globalDate = movie?.release_date || '';
    if (!isValidReleaseDate(globalDate)) {
      return {
        code: 'unknown',
        label: 'Release Date Unknown',
        badgeLabel: 'Release Date Unknown',
        date: null,
        isReleased: false,
        isProduction: false,
        regional: false,
      };
    }

    return {
      code: globalDate <= today ? 'regional_unconfirmed' : 'upcoming',
      label:
        globalDate <= today
          ? `Released internationally · Unconfirmed in ${regionalInfo.regionCode}`
          : 'Upcoming',
      badgeLabel:
        globalDate <= today
          ? 'No Regional Date'
          : 'Upcoming',
      date: globalDate,
      isReleased: false,
      isGlobalReleased: globalDate <= today,
      isProduction: false,
      regional: false,
    };
  }

  const date = movie?.release_date || '';
  if (!isValidReleaseDate(date)) {
    return {
      code: 'unknown',
      label: 'Release Date Unknown',
      badgeLabel: 'Release Date Unknown',
      date: null,
      isReleased: false,
      isProduction: false,
    };
  }

  const isReleased = date <= today;
  return {
    code: isReleased ? 'released' : 'upcoming',
    label: isReleased ? 'Released' : 'Upcoming',
    badgeLabel: isReleased ? 'Released' : 'Upcoming',
    date,
    isReleased,
    isProduction: false,
  };
}

/**
 * Compute days remaining until a confirmed future release date.
 * Returns null if date is invalid or already passed.
 */
export function getReleaseCountdown(dateString) {
  if (!isValidReleaseDate(dateString)) return null;
  const today = new Date(`${getTodayIso()}T00:00:00`);
  const target = new Date(`${dateString}T00:00:00`);
  const diffMs = target.getTime() - today.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return null;
  if (days === 1) return 'Tomorrow';
  if (days < 30) return `In ${days} days`;
  const months = Math.floor(days / 30);
  const remDays = days % 30;
  if (months < 12) {
    return remDays > 0 ? `In ${months}mo ${remDays}d` : `In ${months}mo`;
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths > 0 ? `In ${years}y ${remMonths}mo` : `In ${years}y`;
}

/**
 * Strict filter for confirmed movies released within [startIso, endIso].
 * Excludes TV shows, missing dates, and production-stage titles.
 */
export function filterMoviesByDateWindow(movies = [], startIso, endIso) {
  const seen = new Set();
  return ensureMovieOnly(movies).filter((movie) => {
    if (seen.has(movie.id)) return false;
    if (isProductionStage(movie)) return false;
    if (!isDateInRange(movie.release_date, startIso, endIso)) return false;
    seen.add(movie.id);
    return true;
  });
}

/**
 * Strict filter for Upcoming 2027 (2027-01-01 to 2027-12-31 confirmed only).
 */
export function filterConfirmedUpcoming2027(movies = []) {
  return filterMoviesByDateWindow(movies, '2027-01-01', '2027-12-31');
}

/**
 * Group confirmed movies by YYYY-MM month ascending for the release calendar.
 */
export function groupMoviesByMonth(movies = []) {
  const groups = new Map();

  for (const movie of movies) {
    if (!isValidReleaseDate(movie?.release_date)) continue;
    const key = movie.release_date.slice(0, 7);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(movie);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, items]) => {
      const [year, month] = monthKey.split('-');
      const label = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
        'en-US',
        { month: 'long', year: 'numeric' }
      );
      return {
        monthKey,
        label,
        movies: items.sort((a, b) =>
          String(a.release_date).localeCompare(String(b.release_date))
        ),
      };
    });
}
