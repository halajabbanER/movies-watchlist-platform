import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { API_BASE, apiRequest } from './services/api';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Toast from './components/common/Toast';
import LandingPage from './components/layout/LandingPage';
import AuthScreen from './components/auth/AuthScreen';
import WatchlistsTab from './components/watchlists/WatchlistsTab';
import TmdbSearchTab from './components/tmdb/TmdbSearchTab';
import ReviewsTab from './components/reviews/ReviewsTab';
import CommunityTab from './components/community/CommunityTab';
import AdminTab from './components/admin/AdminTab';

export default function App() {
  const { currentUser, userId } = useAuth();
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [activeTab, setActiveTab] = useState('watchlists'); // 'watchlists' | 'search' | 'reviews' | 'community'
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [toast, setToast] = useState(null);

  // Data states
  const [watchlists, setWatchlists] = useState([]);
  const [selectedList, setSelectedList] = useState(null);
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [followStats, setFollowStats] = useState({ followingCount: 0, followersCount: 0 });
  const [followingList, setFollowingList] = useState([]);

  // TMDB Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Review Form state
  const [reviewForm, setReviewForm] = useState({
    tmdbId: '',
    mediaType: 'MOVIE',
    mediaTitle: '',
    rating: 9,
    content: ''
  });

  // Theme effect
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Dynamic Document Title based on active tab and state
  useEffect(() => {
    if (!currentUser) {
      document.title = 'Sign In | CineTrack Platform';
      return;
    }
    const tabTitles = {
      watchlists: selectedList ? `${selectedList.title} | CineTrack` : 'My Watchlists | CineTrack',
      search: searchQuery ? `Search "${searchQuery}" | CineTrack` : 'Discover Movies & Series | CineTrack',
      reviews: 'Reviews & Ratings | CineTrack',
      community: 'Community Directory | CineTrack',
      admin: 'Admin Console | CineTrack'
    };
    document.title = tabTitles[activeTab] || 'CineTrack Platform';
  }, [activeTab, currentUser, selectedList, searchQuery]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const notify = (msg, isError = false) => {
    const text = typeof msg === 'string' ? msg : (msg?.message || 'حدث خطأ غير متوقع');
    setToast({ text, isError });
    setTimeout(() => setToast(null), 4500);
  };

  // Load User Data & Social Stats
  const loadUserData = async (uid = userId) => {
    if (!uid) return;
    try {
      const data = await apiRequest(`${API_BASE}/watchlists/user/${uid}`);
      const listArray = Array.isArray(data) ? data : [];
      setWatchlists(listArray);
      if (listArray.length > 0) {
        setSelectedList((prev) => {
          if (!prev) return listArray[0];
          const exists = listArray.find((l) => l.id === prev.id);
          return exists || listArray[0];
        });
      } else {
        setSelectedList(null);
        setItems([]);
      }

      // Reviews
      try {
        const revData = await apiRequest(`${API_BASE}/reviews/user/${uid}`);
        setReviews(Array.isArray(revData) ? revData : []);
      } catch {
        setReviews([]);
      }

      // Social / Follow Stats
      try {
        const stats = await apiRequest(`${API_BASE}/follows/${uid}/stats`);
        if (stats) setFollowStats(stats);

        const following = await apiRequest(`${API_BASE}/follows/${uid}/following`);
        if (Array.isArray(following)) setFollowingList(following);
      } catch {
        // ignore if not setup yet
      }
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      loadUserData(currentUser.id);
    } else {
      setWatchlists([]);
      setSelectedList(null);
      setItems([]);
      setReviews([]);
      setFollowStats({ followingCount: 0, followersCount: 0 });
      setFollowingList([]);
    }
  }, [currentUser]);

  // Load items when selected watchlist changes
  useEffect(() => {
    if (!selectedList) return;
    apiRequest(`${API_BASE}/watchlist-items/watchlist/${selectedList.id}`)
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => {
        setItems([]);
        notify(err.message, true);
      });
  }, [selectedList]);

  // Watchlist Actions
  const handleCreateList = async (title, isPublic) => {
    try {
      const created = await apiRequest(`${API_BASE}/watchlists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: Number(userId), title, isPublic })
      });
      notify('New collection created successfully!');
      loadUserData();
      return created;
    } catch (err) {
      notify(err.message, true);
      return null;
    }
  };

  const handleCreateListAndAdd = async (title, isPublic, movie) => {
    const trimmed = (title || '').trim();
    if (!trimmed) {
      notify('Please enter a collection name', true);
      return false;
    }
    try {
      const created = await apiRequest(`${API_BASE}/watchlists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: Number(userId), title: trimmed, isPublic: Boolean(isPublic) })
      });
      await apiRequest(`${API_BASE}/watchlist-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          watchlistId: Number(created.id),
          userId: Number(userId),
          tmdbId: Number(movie.tmdbId),
          mediaType: movie.mediaType,
          title: movie.title,
          posterPath: movie.posterPath || null
        })
      });
      await loadUserData();
      setSelectedList(created);
      notify(`Created "${created.title}" and added "${movie.title}"!`);
      return true;
    } catch (err) {
      notify(err.message, true);
      return false;
    }
  };

  const handleDeleteList = async (id) => {
    if (!window.confirm('Are you sure you want to delete this entire watchlist?')) return;
    try {
      await apiRequest(`${API_BASE}/watchlists/${id}?userId=${userId}`, { method: 'DELETE' });
      notify('Watchlist deleted successfully');
      loadUserData();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleUpdateList = async (id, title, isPublic) => {
    const trimmed = (title || '').trim();
    if (!trimmed) {
      notify('Collection title cannot be empty', true);
      return false;
    }
    try {
      const updated = await apiRequest(`${API_BASE}/watchlists/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: Number(userId), title: trimmed, isPublic: Boolean(isPublic) })
      });
      setWatchlists((prev) => prev.map((l) => (l.id === id ? updated : l)));
      setSelectedList((prev) => (prev?.id === id ? updated : prev));
      notify(`Updated collection "${updated.title}"!`);
      return true;
    } catch (err) {
      notify(err.message, true);
      return false;
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await apiRequest(`${API_BASE}/watchlist-items/${itemId}?userId=${userId}`, {
        method: 'DELETE'
      });
      setItems((prev) => prev.filter((item) => item.id !== itemId));
      notify('Movie removed from watchlist');
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleUpdateItemStatus = async (itemId, newStatus) => {
    const previousItems = [...items];
    // Optimistic UI update: change status instantly on screen
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, status: newStatus } : it))
    );

    // Persist to backend database
    try {
      const updated = await apiRequest(`${API_BASE}/watchlist-items/${itemId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: Number(userId), status: newStatus })
      });
      setItems((prev) =>
        prev.map((it) => (it.id === itemId ? { ...it, status: updated.status || newStatus } : it))
      );
      notify(`Status updated to: ${newStatus.replace(/_/g, ' ')} ✅`);
    } catch (err) {
      setItems(previousItems);
      notify(err.message, true);
    }
  };

  // TMDB Search Actions
  const handleSearchMovies = async (e, customQuery) => {
    if (e) e.preventDefault();
    const q = (customQuery !== undefined ? customQuery : searchQuery).trim();
    if (!q) return;
    setIsSearching(true);
    try {
      const results = await apiRequest(
        `${API_BASE}/tmdb/search?query=${encodeURIComponent(q)}`
      );
      const array = Array.isArray(results) ? results : [];
      setSearchResults(array);
      if (array.length === 0) {
        notify('No movies or series found matching your query.');
      }
    } catch (err) {
      notify(err.message, true);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddFromSearch = async (movie, targetWatchlistId) => {
    const resolvedId = targetWatchlistId || selectedList?.id;
    const targetList =
      watchlists.find((w) => Number(w.id) === Number(resolvedId)) || selectedList;

    if (!targetList?.id) {
      notify('Please select or create a watchlist first!', true);
      return;
    }
    try {
      const data = await apiRequest(`${API_BASE}/watchlist-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          watchlistId: Number(targetList.id),
          userId: Number(userId),
          tmdbId: Number(movie.tmdbId),
          mediaType: movie.mediaType,
          title: movie.title,
          posterPath: movie.posterPath || null
        })
      });

      if (Number(targetList.id) === Number(selectedList?.id)) {
        setItems((prev) => [...prev, data]);
      }
      notify(`Added "${movie.title}" to "${targetList.title}"!`);
    } catch (err) {
      notify(err.message, true);
    }
  };

  // Review Actions
  const handleAddReview = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: Number(userId),
          tmdbId: Number(reviewForm.tmdbId),
          mediaType: reviewForm.mediaType,
          mediaTitle: reviewForm.mediaTitle || null,
          rating: Number(reviewForm.rating),
          content: reviewForm.content
        })
      });
      setReviews((prev) => [data, ...prev]);
      setReviewForm({ tmdbId: '', mediaType: 'MOVIE', mediaTitle: '', rating: 9, content: '' });
      notify('Review published successfully!');
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await apiRequest(`${API_BASE}/reviews/${reviewId}?userId=${userId}`, {
        method: 'DELETE'
      });
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      notify('Review deleted');
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleUpdateReview = async (reviewId, rating, content) => {
    const trimmed = (content || '').trim();
    if (!trimmed) {
      notify('Review content cannot be empty', true);
      return false;
    }
    try {
      const updated = await apiRequest(`${API_BASE}/reviews/${reviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: Number(userId),
          rating: Number(rating),
          content: trimmed
        })
      });
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      notify('Review updated successfully!');
      return true;
    } catch (err) {
      notify(err.message, true);
      return false;
    }
  };

  const handleFlagReview = async (reviewId) => {
    try {
      await apiRequest(`${API_BASE}/reviews/${reviewId}/flag`, { method: 'PATCH' });
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, isFlagged: true } : r))
      );
      notify('Review flagged for community moderation.');
    } catch (err) {
      notify(err.message, true);
    }
  };

  // Community / Follow Actions
  const handleFollowUser = async (targetId) => {
    if (!targetId || Number(targetId) === Number(userId)) {
      notify('Enter a valid User ID different from your own', true);
      return;
    }
    try {
      await apiRequest(`${API_BASE}/follows/${userId}/follow/${targetId}`, {
        method: 'POST'
      });
      notify(`You are now following user #${targetId}!`);
      loadUserData();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleUnfollowUser = async (targetId) => {
    try {
      await apiRequest(`${API_BASE}/follows/${userId}/unfollow/${targetId}`, {
        method: 'DELETE'
      });
      notify(`Unfollowed user #${targetId}`);
      loadUserData();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleOpenReviewForMovie = (movieOrItem) => {
    setReviewForm({
      tmdbId: String(movieOrItem.tmdbId),
      mediaType: movieOrItem.mediaType || 'MOVIE',
      mediaTitle: movieOrItem.title || '',
      rating: 9,
      content: ''
    });
    setActiveTab('reviews');
    notify(`Selected "${movieOrItem.title}" for review!`);
  };

  const handleQuickSearch = (query) => {
    setSearchQuery(query);
    setActiveTab('search');
    handleSearchMovies(null, query);
  };

  // If unauthenticated: Show Landing Page or Auth screen
  if (!currentUser) {
    if (!showAuthScreen) {
      return (
        <LandingPage
          theme={theme}
          toggleTheme={toggleTheme}
          toast={toast}
          onGetStarted={() => setShowAuthScreen(true)}
        />
      );
    }
    return (
      <AuthScreen
        theme={theme}
        toggleTheme={toggleTheme}
        toast={toast}
        notify={notify}
        onBackToLanding={() => setShowAuthScreen(false)}
      />
    );
  }

  return (
    <div className="app-container">
      <Toast toast={toast} />

      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onBrandClick={() => setActiveTab('watchlists')}
      />

      {/* Spotlight & Dynamic Stats */}
      <div className="spotlight-banner">
        <div className="spotlight-info">
          <h1>Curate Your Cinema Universe</h1>
          <p>
            Build public and private watchlists, discover trending cinema powered by TMDB, track your watch progress, and review your favorite films.
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-number">{watchlists.length}</div>
            <div className="stat-title">Watchlists</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{items.length}</div>
            <div className="stat-title">Current Items</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{reviews.length}</div>
            <div className="stat-title">Reviews</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{followStats.followingCount || 0}</div>
            <div className="stat-title">Following</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <nav className="tabs-navigation">
        <button
          className={`tab-btn ${activeTab === 'watchlists' ? 'active' : ''}`}
          onClick={() => setActiveTab('watchlists')}
        >
          <i className="bi bi-collection-play-fill me-1 text-primary"></i>
          <span>My Watchlists ({watchlists.length})</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          <i className="bi bi-search-heart-fill me-1 text-info"></i>
          <span>Discover TMDB</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          <i className="bi bi-star-fill me-1 text-warning"></i>
          <span>Reviews & Ratings ({reviews.length})</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'community' ? 'active' : ''}`}
          onClick={() => setActiveTab('community')}
        >
          <i className="bi bi-people-fill me-1 text-success"></i>
          <span>Community Directory</span>
        </button>
        {currentUser?.role === 'ROLE_ADMIN' && (
          <button
            className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <i className="bi bi-shield-lock-fill me-1 text-danger"></i>
            <span>Admin Center</span>
          </button>
        )}
      </nav>

      {/* Active Tab Content */}
      {activeTab === 'watchlists' && (
        <WatchlistsTab
          watchlists={watchlists}
          selectedList={selectedList}
          items={items}
          onSelectList={(list) => setSelectedList(list)}
          onCreateList={handleCreateList}
          onUpdateList={handleUpdateList}
          onDeleteList={handleDeleteList}
          onUpdateItemStatus={handleUpdateItemStatus}
          onRemoveItem={handleRemoveItem}
          onAddMovie={handleAddFromSearch}
          onCreateListAndAdd={handleCreateListAndAdd}
          onFlagReview={handleFlagReview}
          onOpenReview={handleOpenReviewForMovie}
          onNavigateToSearch={() => setActiveTab('search')}
          onQuickSearch={handleQuickSearch}
        />
      )}

      {activeTab === 'search' && (
        <TmdbSearchTab
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          setSearchResults={setSearchResults}
          isSearching={isSearching}
          onSearch={handleSearchMovies}
          watchlists={watchlists}
          selectedList={selectedList}
          onAddMovie={handleAddFromSearch}
          onCreateListAndAdd={handleCreateListAndAdd}
          onFlagReview={handleFlagReview}
          onOpenReview={handleOpenReviewForMovie}
          onNavigateToWatchlists={() => setActiveTab('watchlists')}
        />
      )}

      {activeTab === 'reviews' && (
        <ReviewsTab
          reviews={reviews}
          reviewForm={reviewForm}
          setReviewForm={setReviewForm}
          onAddReview={handleAddReview}
          onUpdateReview={handleUpdateReview}
          onDeleteReview={handleDeleteReview}
          onFlagReview={handleFlagReview}
        />
      )}

      {activeTab === 'community' && (
        <CommunityTab
          followingList={followingList}
          currentUserId={userId}
          onFollowUser={handleFollowUser}
          onUnfollowUser={handleUnfollowUser}
          watchlists={watchlists}
          selectedList={selectedList}
          onAddMovie={handleAddFromSearch}
          onCreateListAndAdd={handleCreateListAndAdd}
          onFlagReview={handleFlagReview}
          onOpenReview={handleOpenReviewForMovie}
          onNavigateToWatchlists={() => setActiveTab('watchlists')}
        />
      )}

      {activeTab === 'admin' && currentUser?.role === 'ROLE_ADMIN' && (
        <AdminTab notify={notify} />
      )}

      <Footer />
    </div>
  );
}

