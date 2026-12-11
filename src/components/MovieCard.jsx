import React, { useState } from 'react';
import { Heart, Film, Calendar, Info } from 'lucide-react';

export default function MovieCard({ movie, isFavorite, onToggleFavorite, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const hasPoster = movie.Poster && movie.Poster !== 'N/A' && !imgError;

  return (
    <article className="movie-card">
      <div className="poster-wrap" onClick={() => onSelect(movie.imdbID)}>
        {hasPoster ? (
          <img
            src={movie.Poster}
            alt={`${movie.Title} poster`}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="poster-fallback">
            <Film size={36} />
            <span>No Poster Available</span>
          </div>
        )}

        <span className="type-badge">{movie.Type || 'movie'}</span>

        <button
          type="button"
          className={`fav-btn ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(movie);
          }}
          title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
          aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="movie-card-info">
        <h3 onClick={() => onSelect(movie.imdbID)} title={movie.Title}>
          {movie.Title}
        </h3>
        <div className="movie-card-meta">
          <span>
            <Calendar size={13} /> {movie.Year}
          </span>
          <button
            type="button"
            className="details-link"
            onClick={() => onSelect(movie.imdbID)}
          >
            <Info size={14} /> Details
          </button>
        </div>
      </div>
    </article>
  );
}
