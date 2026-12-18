import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MovieProvider } from './context/MovieContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CountriesPage } from './pages/CountriesPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { GenresPage } from './pages/GenresPage';
import { MovieDetailsPage } from './pages/MovieDetailsPage';
import { PersonPage } from './pages/PersonPage';
import { WatchlistPage } from './pages/WatchlistPage';
import { WatchedPage } from './pages/WatchedPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { ComparePage } from './pages/ComparePage';
import { RandomPickerPage } from './pages/RandomPickerPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <BrowserRouter>
      <MovieProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/countries" element={<CountriesPage />} />
            <Route path="/releases" element={<ReleasesPage />} />
            <Route path="/genres" element={<GenresPage />} />
            <Route path="/movie/:id" element={<MovieDetailsPage />} />
            <Route path="/person/:id" element={<PersonPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/watched" element={<WatchedPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/picker" element={<RandomPickerPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </MovieProvider>
    </BrowserRouter>
  );
}

export default App;
