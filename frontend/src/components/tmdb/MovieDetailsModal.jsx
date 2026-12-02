import React, { useState, useEffect } from 'react';
import { API_BASE, apiRequest, TMDB_IMG } from '../../services/api';

export default function MovieDetailsModal({
  movie,
  onClose,
  onAddMovie,
  onCreateListAndAdd,
  onFlagReview,
  onOpenReview,
  canAddToWatchlist,
  watchlists = [],
  selectedList = null,
  onNavigateToWatchlists
}) {
  const [details, setDetails] = useState(null);
  const [mediaReviews, setMediaReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [targetWatchlistId, setTargetWatchlistId] = useState(
    () => selectedList?.id || watchlists[0]?.id || ''
  );
  const [showNewListForm, setShowNewListForm] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListPublic, setNewListPublic] = useState(true);
  const [isCreatingList, setIsCreatingList] = useState(false);

  const handleCreateListSubmit = async (e) => {
    e.preventDefault();
    if (!onCreateListAndAdd || !newListTitle.trim()) return;
    setIsCreatingList(true);
    const ok = await onCreateListAndAdd(newListTitle.trim(), newListPublic, info);
    setIsCreatingList(false);
    if (ok) {
      setShowNewListForm(false);
      setNewListTitle('');
    }
  };

  useEffect(() => {
    setTargetWatchlistId(selectedList?.id || watchlists[0]?.id || '');
  }, [selectedList, watchlists]);

  useEffect(() => {
    if (!movie) return;
    let isMounted = true;
    setLoading(true);

    const type = movie.mediaType || 'MOVIE';
    const id = movie.tmdbId;

    Promise.all([
      apiRequest(`${API_BASE}/tmdb/details/${type}/${id}`).catch(() => null),
      apiRequest(`${API_BASE}/reviews/media/${type}/${id}`).catch(() => [])
    ])
      .then(([detailsData, reviewsData]) => {
        if (!isMounted) return;
        setDetails(detailsData || movie);
        setMediaReviews(Array.isArray(reviewsData) ? reviewsData : []);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [movie]);

  if (!movie) return null;

  const info = details || movie;
  const posterUrl = info.posterPath
    ? (info.posterPath.startsWith('http') ? info.posterPath : `${TMDB_IMG}${info.posterPath}`)
    : 'https://via.placeholder.com/300x450/e2e8f0/0284c7?text=No+Poster';

  const backdropUrl = info.backdropPath
    ? `https://image.tmdb.org/t/p/w780${info.backdropPath}`
    : null;

  return (
    <div className="public-list-modal-overlay" onClick={onClose}>
      <div
        className="public-list-modal"
        style={{ maxWidth: '780px', padding: 0, overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Backdrop Header */}
        <div
          style={{
            position: 'relative',
            minHeight: '190px',
            background: backdropUrl
              ? `linear-gradient(to bottom, rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.92)), url(${backdropUrl}) center/cover no-repeat`
              : 'var(--primary-gradient)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: '24px'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              background: 'rgba(15, 23, 42, 0.75)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem'
            }}
            title="Close details"
          >
            ✕
          </button>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end', width: '100%', flexWrap: 'wrap' }}>
            <img
              src={posterUrl}
              alt={info.title}
              style={{
                width: '105px',
                height: '155px',
                objectFit: 'cover',
                borderRadius: '10px',
                border: '2px solid rgba(255,255,255,0.35)',
                boxShadow: '0 8px 20px rgba(0,0,0,0.4)'
              }}
            />

            <div style={{ flex: 1, color: '#ffffff' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span className={`badge-pill ${info.mediaType === 'TV' ? 'badge-tv' : 'badge-movie'}`}>
                  {info.mediaType === 'TV' ? '📺 TV SERIES' : '🎬 MOVIE'}
                </span>
                {info.voteAverage > 0 && (
                  <span className="badge-pill badge-rating">
                    ★ {Number(info.voteAverage).toFixed(1)} / 10
                  </span>
                )}
                {info.releaseDate && (
                  <span className="badge-pill" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>
                    📅 {info.releaseDate.substring(0, 4)}
                  </span>
                )}
                {info.runtime ? (
                  <span className="badge-pill" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>
                    ⏱️ {info.runtime} min
                  </span>
                ) : null}
                {info.numberOfSeasons ? (
                  <span className="badge-pill" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>
                    🎞️ {info.numberOfSeasons} Seasons • {info.numberOfEpisodes} Episodes
                  </span>
                ) : null}
              </div>

              <h2 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0, color: '#ffffff' }}>
                {info.title}
              </h2>
              {info.tagline && (
                <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)', fontStyle: 'italic', margin: '4px 0 0' }}>
                  "{info.tagline}"
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div style={{ padding: '24px', maxHeight: '60vh', overflowY: 'auto' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
              Loading full story, trailer, and details...
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Genres */}
              {info.genres && info.genres.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {info.genres.map((g) => (
                    <span
                      key={g}
                      className="chip-btn"
                      style={{ cursor: 'default', fontSize: '0.78rem', padding: '4px 10px' }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Story / Overview */}
              <div
                style={{
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px'
                }}
              >
                <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-main)' }}>
                  <i className="bi bi-book-half me-2 text-primary"></i>
                  Story & Overview
                </h4>
                <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: 'var(--text-muted)', margin: 0 }}>
                  {info.overview && info.overview.trim()
                    ? info.overview
                    : 'No detailed synopsis available for this title on TMDB yet.'}
                </p>
                {info.director && (
                  <div style={{ marginTop: '10px', fontSize: '0.86rem', color: 'var(--text-main)' }}>
                    <strong>🎬 Director:</strong> {info.director}
                  </div>
                )}
              </div>

              {/* Cast / Actors Section */}
              {info.cast && info.cast.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '12px', color: 'var(--text-main)' }}>
                    <i className="bi bi-people-fill me-2 text-info"></i>
                    Top Cast & Actors ({info.cast.length})
                  </h4>
                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      overflowX: 'auto',
                      paddingBottom: '8px'
                    }}
                  >
                    {info.cast.map((actor) => (
                      <div
                        key={actor.id || actor.name}
                        style={{
                          width: '115px',
                          flexShrink: 0,
                          background: 'var(--bg-surface-elevated)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          overflow: 'hidden',
                          boxShadow: 'var(--shadow-sm)'
                        }}
                      >
                        <img
                          src={
                            actor.profilePath
                              ? `https://image.tmdb.org/t/p/w185${actor.profilePath}`
                              : 'https://via.placeholder.com/185x278/e2e8f0/64748b?text=No+Photo'
                          }
                          alt={actor.name}
                          style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                          loading="lazy"
                        />
                        <div style={{ padding: '6px 8px' }}>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              color: 'var(--text-main)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                            title={actor.name}
                          >
                            {actor.name}
                          </div>
                          {actor.character && (
                            <div
                              style={{
                                fontSize: '0.7rem',
                                color: 'var(--text-muted)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                              title={actor.character}
                            >
                              {actor.character}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons Bar */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                {canAddToWatchlist && onAddMovie ? (
                  watchlists.length > 1 ? (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 'auto', minWidth: '170px' }}
                        value={targetWatchlistId}
                        onChange={(e) => setTargetWatchlistId(e.target.value)}
                        aria-label="Choose collection"
                      >
                        {watchlists.map((list) => (
                          <option key={list.id} value={list.id}>
                            {list.title} ({list.isPublic ? 'Public' : 'Private'})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm d-flex align-items-center gap-2"
                        onClick={() => onAddMovie(info, targetWatchlistId)}
                      >
                        <i className="bi bi-plus-circle-fill"></i>
                        <span>Add to Collection</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm d-flex align-items-center gap-2"
                      onClick={() => onAddMovie(info, watchlists[0]?.id)}
                    >
                      <i className="bi bi-plus-circle-fill"></i>
                      <span>
                        {watchlists[0]?.title
                          ? `Add to "${watchlists[0].title}"`
                          : 'Add to Current Watchlist'}
                      </span>
                    </button>
                  )
                ) : onNavigateToWatchlists ? (
                  <button
                    type="button"
                    className="btn btn-sm d-flex align-items-center gap-2"
                    style={{
                      color: 'var(--accent-amber)',
                      background: 'rgba(245, 158, 11, 0.1)',
                      border: '1px dashed var(--accent-amber)'
                    }}
                    onClick={() => {
                      onClose();
                      onNavigateToWatchlists();
                    }}
                  >
                    <i className="bi bi-folder-plus"></i>
                    <span>Create a collection first</span>
                  </button>
                ) : null}

                {onCreateListAndAdd && (
                  <button
                    type="button"
                    className="btn btn-outline-info btn-sm d-flex align-items-center gap-1"
                    onClick={() => setShowNewListForm((prev) => !prev)}
                  >
                    <i className="bi bi-folder-plus"></i>
                    <span>{showNewListForm ? 'Cancel New List' : '+ New Collection'}</span>
                  </button>
                )}

                {onOpenReview && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
                    onClick={() => {
                      onClose();
                      onOpenReview(info);
                    }}
                  >
                    <i className="bi bi-star-fill text-warning"></i>
                    <span>Write Review</span>
                  </button>
                )}
              </div>

              {showNewListForm && onCreateListAndAdd && (
                <form
                  onSubmit={handleCreateListSubmit}
                  style={{
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <input
                    type="text"
                    placeholder="New collection name..."
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    required
                    style={{ marginBottom: 0 }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newListPublic}
                        onChange={(e) => setNewListPublic(e.target.checked)}
                        style={{ width: 'auto', margin: 0 }}
                      />
                      <span>Public collection</span>
                    </label>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={isCreatingList || !newListTitle.trim()}>
                      {isCreatingList ? 'Creating...' : 'Create & Add'}
                    </button>
                  </div>
                </form>
              )}

              {/* Community Reviews for this Title */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '10px', color: 'var(--text-main)' }}>
                  <i className="bi bi-chat-quote-fill me-2 text-warning"></i>
                  Community Reviews ({mediaReviews.length})
                </h4>
                {mediaReviews.length === 0 ? (
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-faint)', margin: 0 }}>
                    No community reviews for this title yet. Be the first to review it!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {mediaReviews.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          background: 'var(--bg-surface-elevated)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.88rem' }}>
                            {rev.username || rev.user?.username || 'Community Member'}
                          </strong>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ color: 'var(--accent-amber)', fontWeight: 800, fontSize: '0.88rem' }}>
                              ★ {rev.rating} / 10
                            </span>
                            {onFlagReview && (
                              rev.isFlagged ? (
                                <span style={{ fontSize: '0.72rem', color: 'var(--accent-rose)', fontWeight: 700 }}>
                                  🚩 Flagged
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  style={{ padding: '2px 7px', fontSize: '0.72rem' }}
                                  onClick={() => {
                                    onFlagReview(rev.id);
                                    setMediaReviews((prev) =>
                                      prev.map((r) => (r.id === rev.id ? { ...r, isFlagged: true } : r))
                                    );
                                  }}
                                  title="Report this review"
                                >
                                  🚩 Flag
                                </button>
                              )
                            )}
                          </div>
                        </div>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>
                          {rev.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

