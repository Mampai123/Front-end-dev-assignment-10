import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Search,
  Film,
  Heart,
  KeyRound,
  Loader2,
  AlertTriangle,
  Sparkles,
  X,
  Trash2,
} from 'lucide-react';
import { fetchMovieDetails, searchMovies } from './api/omdbApi';
import { useDebounce } from './hooks/useDebounce';
import MovieCard from './components/MovieCard';
import MovieDetailModal from './components/MovieDetailModal';
import Pagination from './components/Pagination';
import './App.css';

const FAVORITES_STORAGE_KEY = 'cinevault_favorites_v1';
const API_KEY_STORAGE_KEY = 'cinevault_omdb_api_key';

export default function App() {
  const [query, setQuery] = useState('Inception');
  const [typeFilter, setTypeFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [page, setPage] = useState(1);

  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(API_KEY_STORAGE_KEY) || import.meta.env.VITE_OMDB_API_KEY || ''
  );
  const [apiKeyInput, setApiKeyInput] = useState(apiKey);
  const [demoMode, setDemoMode] = useState(() => !localStorage.getItem(API_KEY_STORAGE_KEY) && !import.meta.env.VITE_OMDB_API_KEY);

  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'favorites'

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const debouncedQuery = useDebounce(query, 400);
  const debouncedYear = useDebounce(yearFilter, 400);
  const searchAbortRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  // Reset to page 1 whenever search criteria change
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, typeFilter, debouncedYear, demoMode]);

  const runSearch = useCallback(async () => {
    if (!debouncedQuery.trim()) {
      setMovies([]);
      setTotalResults(0);
      setError('');
      return;
    }

    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    const controller = new AbortController();
    searchAbortRef.current = controller;

    setLoading(true);
    setError('');

    try {
      const data = await searchMovies({
        query: debouncedQuery,
        page,
        type: typeFilter,
        year: debouncedYear,
        apiKey,
        demoMode,
        signal: controller.signal,
      });
      setMovies(data.results);
      setTotalResults(data.totalResults);
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (err.message === 'NO_API_KEY') {
        setError('Enter your OMDb API key above or enable Demo Dataset Mode to search live movies.');
      } else {
        setError(err.message || 'Failed to fetch movies from OMDb API.');
      }
      setMovies([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, page, typeFilter, debouncedYear, apiKey, demoMode]);

  useEffect(() => {
    runSearch();
    return () => {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
    };
  }, [runSearch]);

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    const cleaned = apiKeyInput.trim();
    setApiKey(cleaned);
    localStorage.setItem(API_KEY_STORAGE_KEY, cleaned);
    if (cleaned) {
      setDemoMode(false);
    }
  };

  const handleSelectMovie = async (imdbID) => {
    if (!imdbID) return;
    setSelectedMovie(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const details = await fetchMovieDetails({ imdbID, apiKey, demoMode });
      setSelectedMovie(details);
    } catch (err) {
      setDetailError(err.message || 'Could not load movie details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const isFavorite = (imdbID) => favorites.some((fav) => fav.imdbID === imdbID);

  const toggleFavorite = (movie) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.imdbID === movie.imdbID);
      if (exists) {
        return prev.filter((f) => f.imdbID !== movie.imdbID);
      }
      return [
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Type: movie.Type,
          Poster: movie.Poster,
        },
        ...prev,
      ];
    });
  };

  const handleFavoriteDropdownChange = (e) => {
    const id = e.target.value;
    if (id) {
      handleSelectMovie(id);
    }
  };

  const displayedMovies = activeTab === 'favorites' ? favorites : movies;

  return (
    <div className="app-shell">
      <header className="cinema-header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-badge">
              <Film size={22} />
            </div>
            <div>
              <h1>CineVault</h1>
              <p>OMDb Movie Search · Debounced · Ratings & Favorites</p>
            </div>
          </div>

          <div className="header-controls">
            <form className="api-key-form" onSubmit={handleSaveApiKey}>
              <KeyRound size={15} className="key-icon" />
              <input
                type="text"
                placeholder="OMDb API Key (omdbapi.com)"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
              />
              <button type="submit" className="btn-save-key">
                Use Key
              </button>
            </form>

            <button
              type="button"
              className={`demo-toggle ${demoMode ? 'active' : ''}`}
              onClick={() => setDemoMode((prev) => !prev)}
              title="Toggle offline demo dataset when no OMDb key is configured"
            >
              <Sparkles size={15} />
              {demoMode ? 'Demo Mode: ON' : 'Demo Mode: OFF'}
            </button>
          </div>
        </div>
      </header>

      <main className="container main-wrap">
        <section className="search-bar-panel">
          <div className="search-input-wrap">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (activeTab !== 'search') setActiveTab('search');
              }}
              placeholder="Search movies, series, or episodes (debounced 400ms)..."
            />
            {query && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setQuery('')}
                aria-label="Clear query"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by media type"
          >
            <option value="">All Types</option>
            <option value="movie">Movies</option>
            <option value="series">Series</option>
            <option value="episode">Episodes</option>
          </select>

          <input
            type="text"
            className="year-input"
            placeholder="Year"
            maxLength={4}
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value.replace(/\D/g, ''))}
            aria-label="Filter by release year"
          />

          <div className="fav-select-wrap">
            <Heart size={15} className="fav-select-icon" />
            <select
              value=""
              onChange={handleFavoriteDropdownChange}
              aria-label="Select from favorites"
              disabled={favorites.length === 0}
            >
              <option value="">
                {favorites.length === 0
                  ? 'Select Favorite (0)'
                  : `Select Favorite (${favorites.length})`}
              </option>
              {favorites.map((fav) => (
                <option key={fav.imdbID} value={fav.imdbID}>
                  {fav.Title} ({fav.Year})
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="tabs-row">
          <div className="tab-buttons">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
            >
              Search Results
              {activeTab === 'search' && totalResults > 0 && (
                <span className="count-pill">{totalResults}</span>
              )}
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setActiveTab('favorites')}
            >
              <Heart size={15} /> Favorites
              <span className="count-pill">{favorites.length}</span>
            </button>
          </div>

          {activeTab === 'favorites' && favorites.length > 0 && (
            <button
              type="button"
              className="clear-favs-btn"
              onClick={() => setFavorites([])}
            >
              <Trash2 size={14} /> Clear All Favorites
            </button>
          )}
        </div>

        {demoMode && activeTab === 'search' && (
          <div className="info-banner">
            <Sparkles size={16} />
            <span>
              Running in <strong>Demo Dataset Mode</strong> (try searching &quot;Inception&quot;,
              &quot;Interstellar&quot;, &quot;Dark Knight&quot;, &quot;Parasite&quot;, &quot;Breaking Bad&quot;, or enter a
              free OMDb API key above for the full OMDb catalog).
            </span>
          </div>
        )}

        {activeTab === 'search' && error && (
          <div className="error-box" role="alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'search' && loading ? (
          <div className="empty-box">
            <Loader2 size={36} className="spin" />
            <h3>Searching movies...</h3>
            <p>Debounced query optimization active.</p>
          </div>
        ) : displayedMovies.length === 0 ? (
          <div className="empty-box">
            <Film size={40} className="muted-icon" />
            <h3>
              {activeTab === 'favorites'
                ? 'No favorite movies saved yet'
                : debouncedQuery.trim()
                ? `No movies found for "${debouncedQuery}"`
                : 'Type a movie title to start searching'}
            </h3>
            <p>
              {activeTab === 'favorites'
                ? 'Click the heart icon on any movie card to save it here for quick selection.'
                : 'Try adjusting your search keywords, year, or type filter.'}
            </p>
          </div>
        ) : (
          <>
            <section className="movie-grid">
              {displayedMovies.map((movie) => (
                <MovieCard
                  key={movie.imdbID}
                  movie={movie}
                  isFavorite={isFavorite(movie.imdbID)}
                  onToggleFavorite={toggleFavorite}
                  onSelect={handleSelectMovie}
                />
              ))}
            </section>

            {activeTab === 'search' && (
              <Pagination
                currentPage={page}
                totalResults={totalResults}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}
      </main>

      <MovieDetailModal
        movie={selectedMovie}
        loading={detailLoading}
        error={detailError}
        isFavorite={selectedMovie ? isFavorite(selectedMovie.imdbID) : false}
        onToggleFavorite={toggleFavorite}
        onClose={() => {
          setSelectedMovie(null);
          setDetailError('');
          setDetailLoading(false);
        }}
      />
    </div>
  );
}
