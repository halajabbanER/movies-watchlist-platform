import React, { useState } from 'react';

export default function WatchlistSidebar({
  watchlists,
  selectedList,
  onSelectList,
  onCreateList,
  onUpdateList,
  onDeleteList,
  onQuickSearch
}) {
  const [showNewListForm, setShowNewListForm] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [quickSearchInput, setQuickSearchInput] = useState('');
  const [editingListId, setEditingListId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editIsPublic, setEditIsPublic] = useState(true);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const startEditingList = (e, list) => {
    e.stopPropagation();
    setEditingListId(list.id);
    setEditTitle(list.title);
    setEditIsPublic(Boolean(list.isPublic));
  };

  const handleEditSubmit = async (e, listId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editTitle.trim() || !onUpdateList) return;
    setIsSavingEdit(true);
    const ok = await onUpdateList(listId, editTitle.trim(), editIsPublic);
    setIsSavingEdit(false);
    if (ok) {
      setEditingListId(null);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    onCreateList(newListTitle.trim(), isPublic);
    setNewListTitle('');
    setShowNewListForm(false);
  };

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    if (!quickSearchInput.trim()) return;
    onQuickSearch(quickSearchInput.trim());
  };

  return (
    <div>
      <div className="glass-card">
        <div className="card-header-flex">
          <h3 className="card-title">
            <i className="bi bi-folder2-open text-primary"></i>
            <span>Your Collections</span>
          </h3>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowNewListForm(!showNewListForm)}
          >
            {showNewListForm ? '✕' : '+ New List'}
          </button>
        </div>

        {showNewListForm && (
          <form onSubmit={handleFormSubmit} style={{ marginBottom: '18px', animation: 'slideInUp 0.2s ease' }}>
            <input
              placeholder="Collection title (e.g. Must Watch 2026)..."
              value={newListTitle}
              onChange={(e) => setNewListTitle(e.target.value)}
              required
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                style={{ width: 'auto', marginBottom: 0 }}
              />
              Public collection (visible to other users)
            </label>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Save Collection
            </button>
          </form>
        )}

        <div>
          {watchlists.length === 0 ? (
            <div className="empty-placeholder">
              <div className="empty-placeholder-icon">
                <i className="bi bi-inbox-fill text-muted"></i>
              </div>
              <p>No watchlists found yet.</p>
              <button
                className="btn btn-primary btn-sm"
                style={{ marginTop: '10px' }}
                onClick={() => setShowNewListForm(true)}
              >
                + Create First Watchlist
              </button>
            </div>
          ) : (
            watchlists.map((list) => (
              <div
                key={list.id}
                className={`watchlist-nav-item ${selectedList?.id === list.id ? 'active' : ''}`}
                onClick={() => onSelectList(list)}
              >
                {editingListId === list.id ? (
                  <form
                    onSubmit={(e) => handleEditSubmit(e, list.id)}
                    onClick={(e) => e.stopPropagation()}
                    style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      autoFocus
                      style={{ marginBottom: 0, padding: '6px 10px', fontSize: '0.88rem' }}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={editIsPublic}
                        onChange={(e) => setEditIsPublic(e.target.checked)}
                        style={{ width: 'auto', margin: 0 }}
                      />
                      <span>Public collection</span>
                    </label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={isSavingEdit}>
                        {isSavingEdit ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingListId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div>
                      <div className="watchlist-info-title">
                        <i className={list.isPublic ? "bi bi-globe2 text-info me-1" : "bi bi-lock-fill text-muted me-1"}></i>
                        <span>{list.title}</span>
                      </div>
                      <div className="watchlist-meta-tag">
                        <span>ID: #{list.id}</span>
                        <span>•</span>
                        <span>{list.isPublic ? 'Public' : 'Private'}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {onUpdateList && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={(e) => startEditingList(e, list)}
                          title="Edit collection name or privacy"
                        >
                          ✏️
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteList(list.id);
                        }}
                        title="Delete this collection"
                      >
                        ✕
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Search */}
      <div className="glass-card">
        <h3 className="card-title">
          <i className="bi bi-lightning-charge-fill text-warning"></i>
          <span>Quick Search</span>
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
          Search TMDB catalog directly:
        </p>
        <form onSubmit={handleQuickSearchSubmit} className="search-wrapper">
          <input
            placeholder="Movie or show title..."
            value={quickSearchInput}
            onChange={(e) => setQuickSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Go
          </button>
        </form>
      </div>
    </div>
  );
}

