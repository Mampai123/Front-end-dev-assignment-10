import React from 'react';
import {
  X,
  Star,
  Clock,
  Calendar,
  Award,
  Heart,
  Film,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function MovieDetailModal({
  movie,
  loading,
  error,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  if (!movie && !loading && !error) return null;

  const hasPoster = movie?.Poster && movie.Poster !== 'N/A';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close-modal-btn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        {loading ? (
          <div className="modal-state">
            <Loader2 size={34} className="spin" />
            <p>Fetching full movie details & ratings from OMDb...</p>
          </div>
        ) : error ? (
          <div className="modal-state error">
            <AlertCircle size={34} />
            <p>{error}</p>
          </div>
        ) : (
          <div className="detail-grid">
            <div className="detail-poster">
              {hasPoster ? (
                <img src={movie.Poster} alt={movie.Title} />
              ) : (
                <div className="poster-fallback large">
                  <Film size={44} />
                  <span>No Poster Available</span>
                </div>
              )}
            </div>

            <div className="detail-content">
              <div className="detail-header">
                <div className="detail-chips">
                  <span className="chip">{movie.Type?.toUpperCase()}</span>
                  {movie.Rated && movie.Rated !== 'N/A' && (
                    <span className="chip">{movie.Rated}</span>
                  )}
                </div>

                <button
                  type="button"
                  className={`fav-pill-btn ${isFavorite ? 'active' : ''}`}
                  onClick={() => onToggleFavorite(movie)}
                >
                  <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                  {isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}
                </button>
              </div>

              <h2>
                {movie.Title} <span className="year-muted">({movie.Year})</span>
              </h2>

              <div className="detail-submeta">
                {movie.Runtime && movie.Runtime !== 'N/A' && (
                  <span>
                    <Clock size={14} /> {movie.Runtime}
                  </span>
                )}
                {movie.Released && movie.Released !== 'N/A' && (
                  <span>
                    <Calendar size={14} /> {movie.Released}
                  </span>
                )}
                {movie.Genre && movie.Genre !== 'N/A' && <span>{movie.Genre}</span>}
              </div>

              <div className="ratings-strip">
                {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                  <div className="rating-box imdb">
                    <div className="rating-source">
                      <Star size={14} fill="currentColor" /> IMDb
                    </div>
                    <div className="rating-val">{movie.imdbRating} / 10</div>
                  </div>
                )}

                {Array.isArray(movie.Ratings) &&
                  movie.Ratings.filter((r) => r.Source !== 'Internet Movie Database').map(
                    (rating) => (
                      <div key={rating.Source} className="rating-box">
                        <div className="rating-source">{rating.Source}</div>
                        <div className="rating-val">{rating.Value}</div>
                      </div>
                    )
                  )}

                {movie.Metascore && movie.Metascore !== 'N/A' && (
                  <div className="rating-box metascore">
                    <div className="rating-source">Metascore</div>
                    <div className="rating-val">{movie.Metascore} / 100</div>
                  </div>
                )}
              </div>

              <p className="detail-plot">{movie.Plot !== 'N/A' ? movie.Plot : 'No plot summary available.'}</p>

              <dl className="credits-list">
                {movie.Director && movie.Director !== 'N/A' && (
                  <>
                    <dt>Director</dt>
                    <dd>{movie.Director}</dd>
                  </>
                )}
                {movie.Writer && movie.Writer !== 'N/A' && (
                  <>
                    <dt>Writer</dt>
                    <dd>{movie.Writer}</dd>
                  </>
                )}
                {movie.Actors && movie.Actors !== 'N/A' && (
                  <>
                    <dt>Cast</dt>
                    <dd>{movie.Actors}</dd>
                  </>
                )}
                {movie.Language && movie.Language !== 'N/A' && (
                  <>
                    <dt>Language</dt>
                    <dd>{movie.Language}</dd>
                  </>
                )}
                {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
                  <>
                    <dt>Box Office</dt>
                    <dd>{movie.BoxOffice}</dd>
                  </>
                )}
              </dl>

              {movie.Awards && movie.Awards !== 'N/A' && (
                <div className="awards-bar">
                  <Award size={16} />
                  <span>{movie.Awards}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
