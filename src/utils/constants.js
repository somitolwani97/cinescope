export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Explore', path: '/explore' },
  { label: 'Countries', path: '/countries' },
  { label: 'Releases', path: '/releases' },
  { label: 'Genres', path: '/genres' },
  { label: 'Watchlist', path: '/watchlist', badgeKey: 'watchlist' },
  { label: 'Watched', path: '/watched', badgeKey: 'watched' },
];

export const TOOL_LINKS = [
  { label: 'Favorites', path: '/favorites', badgeKey: 'favorites' },
  { label: 'Compare Movies', path: '/compare', badgeKey: 'compare' },
  { label: 'Random Picker', path: '/picker' },
  { label: 'About & Credits', path: '/about' },
];

export const STORAGE_KEYS = {
  WATCHLIST: 'cinescope_watchlist_v1',
  WATCHED: 'cinescope_watched_v1',
  RECENTLY_VIEWED: 'cinescope_recently_viewed_v1',
  FAVORITES: 'cinescope_favorites_v1',
  LOCAL_REVIEWS: 'cinescope_local_reviews_v1',
  COMPARE: 'cinescope_compare_v1',
  SELECTED_REGION: 'cinescope_region_v1',
};

export const TMDB_CONFIG = {
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p',
  POSTER_SIZES: {
    sm: 'w185',
    md: 'w342',
    lg: 'w500',
    xl: 'w780',
    original: 'original',
  },
  BACKDROP_SIZES: {
    sm: 'w780',
    lg: 'w1280',
    original: 'original',
  },
  PROFILE_SIZES: {
    sm: 'w185',
    md: 'h632',
    original: 'original',
  },
  LOGO_SIZES: {
    sm: 'w92',
    md: 'w154',
  },
};

export const COUNTRIES = [
  { code: 'IN', name: 'India', tag: 'IN', native: 'India' },
  { code: 'US', name: 'USA', tag: 'US', native: 'United States' },
  { code: 'KR', name: 'South Korea', tag: 'KR', native: '대한민국' },
  { code: 'JP', name: 'Japan', tag: 'JP', native: '日本' },
  { code: 'GB', name: 'UK', tag: 'GB', native: 'United Kingdom' },
  { code: 'FR', name: 'France', tag: 'FR', native: 'France' },
  { code: 'CN', name: 'China', tag: 'CN', native: '中国' },
  { code: 'ES', name: 'Spain', tag: 'ES', native: 'España' },
  { code: 'DE', name: 'Germany', tag: 'DE', native: 'Deutschland' },
  { code: 'IT', name: 'Italy', tag: 'IT', native: 'Italia' },
];

export const COUNTRY_MAP = Object.fromEntries(
  COUNTRIES.map((country) => [country.code, country])
);

export const MOVIE_GENRES = [
  { id: 28, name: 'Action', desc: 'High-octane stunts & battles' },
  { id: 12, name: 'Adventure', desc: 'Epic journeys & quests' },
  { id: 16, name: 'Animation', desc: 'Hand-crafted & CGI worlds' },
  { id: 35, name: 'Comedy', desc: 'Witty, sharp & feel-good laughs' },
  { id: 80, name: 'Crime', desc: 'Heists, noir & underworld drama' },
  { id: 99, name: 'Documentary', desc: 'Real stories & deep dives' },
  { id: 18, name: 'Drama', desc: 'Character-driven cinema' },
  { id: 10751, name: 'Family', desc: 'Heartwarming stories for all ages' },
  { id: 14, name: 'Fantasy', desc: 'Magic, myth & imagination' },
  { id: 36, name: 'History', desc: 'Defining moments & eras' },
  { id: 27, name: 'Horror', desc: 'Chills, dread & the supernatural' },
  { id: 10402, name: 'Music', desc: 'Concerts, scores & rhythm' },
  { id: 9648, name: 'Mystery', desc: 'Clues, twists & investigations' },
  { id: 10749, name: 'Romance', desc: 'Love stories & chemistry' },
  { id: 878, name: 'Science Fiction', desc: 'Futures, space & tech' },
  { id: 53, name: 'Thriller', desc: 'Relentless suspense & tension' },
  { id: 10752, name: 'War', desc: 'Conflict, courage & survival' },
  { id: 37, name: 'Western', desc: 'Frontiers, dust & outlaws' },
];

export const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'primary_release_date.desc', label: 'Newest Releases' },
  { value: 'primary_release_date.asc', label: 'Oldest Releases' },
];

export const RATING_FILTERS = [
  { value: 0, label: 'Any Rating' },
  { value: 5, label: '5.0+' },
  { value: 6, label: '6.0+' },
  { value: 7, label: '7.0+' },
  { value: 8, label: '8.0+' },
];

export const TMDB_ATTRIBUTION = {
  name: 'The Movie Database (TMDB)',
  url: 'https://www.themoviedb.org/',
  notice:
    'This product uses the TMDB API but is not endorsed or certified by TMDB.',
};

export const MAX_RECENTLY_VIEWED = 20;
export const MAX_COMPARE_MOVIES = 3;
