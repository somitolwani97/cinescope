# CineScope — Movie Discovery & Recommendation Platform

<p align="center">
  <strong>A modern, cinematic movie discovery, tracking, and recommendation web application built with React, Vite, Tailwind CSS, Framer Motion, and the TMDB API.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-Animations-0055FF?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

---

## Features

### Discovery & Exploration
- **Cinematic Home Experience** — Auto-rotating `16:9` trending spotlight hero (`object-top` framing), Quick Discovery Hub, and carousels for **Recommended For You**, **Trending**, **Popular**, **Top Rated**, **Coming Soon**, and **Recently Viewed**.
- **Explore Catalog (`/explore`)** — Debounced movie search, URL-synced filters (Genre, Country of Origin, Release Year, Minimum Rating, Sort Order), and Load More pagination.
- **Instant Search Overlay (`Ctrl+K` / `Cmd+K`)** — Animated modal with live debounced movie suggestions, poster thumbnails, ratings, and keyboard navigation.
- **Explore by Country (`/countries`)** — Searchable country selector covering **India, USA, South Korea, Japan, UK, France, China, Spain, Germany, and Italy**. Clearly separates regional theatrical releases (`region`) from country of origin (`with_origin_country`).
- **Strict Movie Releases & 2027 Calendar (`/releases`)** — Movies only (never TV shows), powered by dynamic current-date calculations:
  - **Now Playing**
  - **Recently Released**
  - **Upcoming 2026**
  - **Upcoming 2027** (strictly confirmed dates `2027-01-01` to `2027-12-31`)
  - **2027 Calendar** grouped month-by-month with release countdowns
- **Genre Explorer (`/genres`)** — Dedicated explorer for all 18 movie genres with combined **Genre + Country + Year + Rating** filtering, sorting, and pagination.

### Rich Movie & Person Details
- **Dynamic Movie Details (`/movie/:id`)** — Title & original title, backdrop, poster, synopsis, genres, release date, runtime, rating & vote count, status, production countries, original language, budget & box office revenue.
- **Regional Release Dates & Certification** — Country-specific theatrical/digital release dates and age certifications without assuming international parity.
- **Official Trailers & Photo Gallery** — Embedded YouTube trailer modal and HD stills gallery with lightbox preview (for released movies; redirects to trailer when no stills exist).
- **Where to Watch** — Streaming, rent, and purchase availability by selected country.
- **Reviews** — Clearly separated **Personal Reviews** (1–5 stars, create/edit/delete saved in LocalStorage) and sanitized **Community Reviews** (displayed for released movies only, with `Read More`).
- **Actor & Director Filmography (`/person/:id`)** — Click any cast member, director, or writer to explore their biography and movie-only credits.

### Personalization, Tracking & Tools
- **Personalized Recommendations** — Analyzes your watched movie genres, excludes watched and watchlisted movies, and ranks candidates using rating and popularity (with trending + popular fallback when watch history is empty).
- **Watchlist (`/watchlist`)**, **Watched & Statistics (`/watched`)**, & **Favorites (`/favorites`)** — All persisted in browser `LocalStorage` with duplicate prevention, cross-list sync, runtime logged, rating distribution chart, decade breakdown, and clickable genre statistics.
- **Movie Comparison (`/compare`)** — Side-by-side comparison of up to 3 movies highlighting the best rating, longest runtime, and highest box office revenue.
- **Random Movie Picker (`/picker`)** — Roulette picker from the movie catalog (filtered by genre, country, rating) or directly from your Watchlist.

---

## Tech Stack

- **Frontend:** React 19, Vite 7, JavaScript (ES Modules)
- **Styling & UI:** Tailwind CSS 3, Lucide React
- **Motion:** Framer Motion (with `useReducedMotion` support)
- **Routing:** React Router 7
- **State & Persistence:** React Context API + Browser `LocalStorage`
- **Data Source:** The Movie Database (TMDB) REST API v3

No backend server, database, authentication, or paid services required.

---

## Project Structure

```text
src/
├── components/
│   ├── common/      # Badge, Button, CountrySelector, EmptyState, ErrorBanner, MotionPrimitives, PosterFallback, ReleaseStatusBadge, SearchOverlay, SectionHeader, Skeletons, Toast
│   ├── layout/      # Layout, Navbar, Footer
│   └── movie/       # CastStrip, HeroBanner, MovieCard, MovieGrid, MoviePhotos, MovieReviews, MovieRow, RatingDistribution, TrailerModal, WatchProvidersCard
├── context/         # MovieContext (Watchlist, Watched, Favorites, Compare, Local Reviews, Region, Genre Cache)
├── hooks/           # useDebounce, useMovies, useRecommendations, useScrolled
├── pages/           # Home, Explore, Countries, Releases, Genres, MovieDetails, Person, Watchlist, Watched, Favorites, Compare, RandomPicker, About, NotFound
├── services/        # tmdbService.js (centralized API layer with caching & strict movie-only filtering)
├── utils/           # constants, formatters, recommendations, releaseUtils, storage
├── App.jsx
├── index.css
└── main.jsx
```

---

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/somitolwani97/cinescope.git
   cd cinescope
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and add your free TMDB v3 API key from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api):
   ```env
   VITE_TMDB_API_KEY=your_tmdb_api_key_here
   ```
   > Never commit `.env` to version control. It is excluded by `.gitignore`.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

---

## Deploying to Vercel

This project includes a [`vercel.json`](./vercel.json) rewrite rule so React Router client-side routes work cleanly on direct visits and page refreshes.

1. Go to [vercel.com/new](https://vercel.com/new) and import `somitolwani97/cinescope`.
2. Verify the build settings (auto-detected by Vite):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Under **Environment Variables**, add:
   - **Name:** `VITE_TMDB_API_KEY`
   - **Value:** *(your TMDB v3 API key)*
4. Click **Deploy**.

---

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.
