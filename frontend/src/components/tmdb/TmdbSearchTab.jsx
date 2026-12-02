import React, { useState } from 'react';
import { TMDB_IMG } from '../../services/api';
import MovieDetailsModal from './MovieDetailsModal';

const POPULAR_SEARCHES = [
  'Inception',
  'Interstellar',
  'Dune',
  'Breaking Bad',
  'The Dark Knight',
  'Gladiator',
  'Arcane',
  'Severance'
];

export default function TmdbSearchTab({
  searchQuery,
  setSearchQuery,
  searchResults,
  setSearchResults,
  isSearching,
  onSearch,
  watchlists,
  selectedList,
  onAddMovie,
  onCreateListAndAdd,
  onFlagReview,
  onOpenReview,
  onNavigateToWatchlists
}) {
  const [selectedMovieForDetails, setSelectedMovieForDetails] = useState(null);
  const [moviePendingCollection, setMoviePendingCollection] = useState(null);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListPublic, setNewListPublic] = useState(true);
  const [isCreatingList, setIsCreatingList] = useState(false);

  const handleAddMovieClick = (movie) => {
    setNewListTitle('');
    setNewListPublic(true);
    setMoviePendingCollection(movie);
  };

  const handleCreateAndAddSubmit = async (e) => {
    e.preventDefault();
    if (!moviePendingCollection || !onCreateListAndAdd) return;
    setIsCreatingList(true);
    const ok = await onCreateListAndAdd(newListTitle, newListPublic, moviePendingCollection);
    setIsCreatingList(false);
    if (ok) {
      setMoviePendingCollection(null);
      setNewListTitle('');
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSearch(e);
  };

  const handleChipClick = (title) => {
    setSearchQuery(title);
    onSearch(null, title);
  };

  return (
    <div className="glass-card">
      <div className="card-header-flex">
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>🔍 Explore Live TMDB Catalog</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Search millions of movies and series directly with live posters, synopsis, and ratings.
          </p>
        </div>
      </div>

      {/* Search Box */}
      <form onSubmit={handleFormSubmit} className="search-wrapper">
        <input
          placeholder="Search by title (e.g. Interstellar, Oppenheimer, Succession, Dune, Gladiator)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSearching}
          style={{ minWidth: '130px' }}
        >
          {isSearching ? 'Searching...' : 'Search TMDB'}
        </button>
      </form>

      {/* Popular Searches */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '24px'
        }}
      >
        <span style={{ fontSize: '0.8rem', color: 'var(--text-faint)', fontWeight: 700 }}>
          POPULAR SEARCHES:
        </span>
        {POPULAR_SEARCHES.map((item) => (
          <button
            key={item}
            type="button"
            className="chip-btn"
            onClick={() => handleChipClick(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Results */}
      {searchResults.length === 0 ? (
        <div className="empty-placeholder">
          <div className="empty-placeholder-icon">🎬</div>
          <p>Type any title above or click one of the popular search tags to explore titles.</p>
        </div>
      ) : (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px'
            }}
          >
            <span style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
              Found <strong>{searchResults.length}</strong> matching titles
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSearchResults([])}
            >
              Clear Results
            </button>
          </div>

          <div className="movies-grid-responsive">
            {searchResults.map((movie) => (
              <div
                key={`${movie.mediaType}-${movie.tmdbId}`}
                className="movie-poster-card"
              >
                <div
                  className="poster-frame"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedMovieForDetails(movie)}
                  title="Click to view story & trailer"
                >
                  <img
                    src={
                      movie.posterPath
                        ? (movie.posterPath.startsWith('http')
                            ? movie.posterPath
                            : `${TMDB_IMG}${movie.posterPath}`)
                        : 'https://via.placeholder.com/300x450/e2e8f0/0284c7?text=No+Poster'
                    }
                    alt={movie.title}
                    loading="lazy"
                  />
                  <div className="badge-overlay-top">
                    <span
                      className={`badge-pill ${
                        movie.mediaType === 'TV' ? 'badge-tv' : 'badge-movie'
                      }`}
                    >
                      {movie.mediaType}
                    </span>
                    {movie.voteAverage ? (
                      <span className="badge-pill badge-rating">
                        ★ {Number(movie.voteAverage).toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="card-details-body">
                  <div>
                    <h4
                      className="movie-card-title"
                      title={movie.title}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedMovieForDetails(movie)}
                    >
                      {movie.title}
                    </h4>
                    <div className="movie-card-meta">
                      {movie.releaseDate ? movie.releaseDate.substring(0, 4) : 'Unknown Year'} • ID: #{movie.tmdbId}
                    </div>
                    {movie.overview && (
                      <p
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          marginBottom: '8px',
                          lineHeight: 1.4
                        }}
                        title={movie.overview}
                      >
                        {movie.overview}
                      </p>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      marginTop: '6px'
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-outline-info btn-sm"
                      onClick={() => setSelectedMovieForDetails(movie)}
                    >
                      🎭 Story & Cast
                    </button>

                    {watchlists.length > 0 ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleAddMovieClick(movie)}
                      >
                        + Add to Collection
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={onNavigateToWatchlists}
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--accent-amber)',
                          background: 'rgba(245, 158, 11, 0.1)',
                          border: '1px dashed var(--accent-amber)',
                          textAlign: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        + Create a collection first
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onOpenReview(movie)}
                    >
                      ✍ Write Review
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedMovieForDetails && (
        <MovieDetailsModal
          movie={selectedMovieForDetails}
          onClose={() => setSelectedMovieForDetails(null)}
          onAddMovie={onAddMovie}
          onOpenReview={onOpenReview}
          canAddToWatchlist={watchlists.length > 0}
          watchlists={watchlists}
          selectedList={selectedList}
          onCreateListAndAdd={onCreateListAndAdd}
          onFlagReview={onFlagReview}
          onNavigateToWatchlists={onNavigateToWatchlists}
        />
      )}

      {moviePendingCollection && (
        <div
          className="public-list-modal-overlay"
          onClick={() => setMoviePendingCollection(null)}
        >
          <div
            className="public-list-modal"
            style={{ maxWidth: '460px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}
            >
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                Choose Collection
              </h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMoviePendingCollection(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Select which watchlist you want to add{' '}
              <strong style={{ color: 'var(--text-main)' }}>
                {moviePendingCollection.title}
              </strong>{' '}
              to:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {watchlists.map((list) => {
                const isCurrent = selectedList && Number(list.id) === Number(selectedList.id);
                return (
                  <button
                    key={list.id}
                    type="button"
                    className="btn btn-secondary"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      padding: '12px 14px',
                      textAlign: 'left',
                      borderColor: isCurrent ? 'var(--accent-primary, #f59e0b)' : undefined
                    }}
                    onClick={() => {
                      onAddMovie(moviePendingCollection, list.id);
                      setMoviePendingCollection(null);
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      📁 {list.title}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {isCurrent && (
                        <span
                          className="badge-pill"
                          style={{
                            background: 'rgba(245, 158, 11, 0.16)',
                            color: '#d97706',
                            fontSize: '0.72rem'
                          }}
                        >
                          Current
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)'
                        }}
                      >
                        {list.isPublic ? '🌐 Public' : '🔒 Private'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {onCreateListAndAdd && (
              <form
                onSubmit={handleCreateAndAddSubmit}
                style={{
                  marginTop: '18px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  ➕ Or create a new collection:
                </div>
                <input
                  type="text"
                  placeholder="New collection name (e.g. Weekend Favorites)..."
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  required
                  style={{ marginBottom: 0 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', cursor: 'pointer', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={newListPublic}
                      onChange={(e) => setNewListPublic(e.target.checked)}
                      style={{ width: 'auto', margin: 0 }}
                    />
                    <span>Public collection</span>
                  </label>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={isCreatingList || !newListTitle.trim()}
                  >
                    {isCreatingList ? 'Creating...' : 'Create & Add'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

