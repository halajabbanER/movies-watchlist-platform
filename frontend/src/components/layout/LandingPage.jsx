import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Toast from '../common/Toast';
import { API_BASE, apiRequest, TMDB_IMG } from '../../services/api';

const SHOWCASE_TITLES = [
  { tmdbId: 157336, mediaType: 'MOVIE', title: 'Interstellar', year: '2014', score: '9.2', status: 'Completed', bg: 'linear-gradient(160deg, #1d4ed8, #0f172a)' },
  { tmdbId: 95396, mediaType: 'TV', title: 'Severance', year: '2022', score: '8.9', status: 'Watching', bg: 'linear-gradient(160deg, #0f766e, #0f172a)' },
  { tmdbId: 693134, mediaType: 'MOVIE', title: 'Dune: Part Two', year: '2024', score: '8.8', status: 'Plan to Watch', bg: 'linear-gradient(160deg, #b45309, #0f172a)' }
];

export default function LandingPage({ theme, toggleTheme, toast, onGetStarted }) {
  const [posters, setPosters] = useState({});

  useEffect(() => {
    let isMounted = true;
    SHOWCASE_TITLES.forEach((item) => {
      apiRequest(`${API_BASE}/tmdb/details/${item.mediaType}/${item.tmdbId}`)
        .then((data) => {
          if (isMounted && data?.posterPath) {
            const url = data.posterPath.startsWith('http')
              ? data.posterPath
              : `${TMDB_IMG}${data.posterPath}`;
            setPosters((prev) => ({ ...prev, [item.tmdbId]: url }));
          }
        })
        .catch(() => {});
    });
    return () => {
      isMounted = false;
    };
  }, []);
  return (
    <div className="app-container">
      <Toast toast={toast} />
      <Navbar theme={theme} toggleTheme={toggleTheme} />

      {/* Hero Section */}
      <section
        className="glass-card"
        style={{
          padding: '48px 36px',
          marginTop: '12px',
          marginBottom: '28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '32px',
          alignItems: 'center'
        }}
      >
        <div>
          <div className="auth-showcase-badge" style={{ marginBottom: '16px' }}>
            <span className="badge-pulse-dot"></span>
            <span>Cinema & TV Watchlist Platform</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2rem, 4vw, 2.85rem)',
              fontWeight: 900,
              lineHeight: 1.15,
              marginBottom: '16px',
              color: 'var(--text-main)'
            }}
          >
            Organize Every Film & Series You Love in{' '}
            <span style={{ color: 'var(--accent-amber)' }}>One Place</span>
          </h1>

          <p
            style={{
              fontSize: '1.02rem',
              lineHeight: 1.7,
              color: 'var(--text-muted)',
              marginBottom: '26px',
              maxWidth: '560px'
            }}
          >
            CineTrack helps you discover trending titles powered by TMDB, build custom public and private collections, track your watching progress, write reviews, and follow fellow cinephiles.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '12px 26px', fontSize: '0.98rem', fontWeight: 700 }}
              onClick={onGetStarted}
            >
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Get Started / Sign In
            </button>
            <a
              href="#features"
              className="btn btn-secondary"
              style={{ padding: '12px 22px', fontSize: '0.95rem', textDecoration: 'none' }}
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Theme-Aware Product UI Preview */}
        <div
          style={{
            background: theme === 'dark'
              ? 'linear-gradient(145deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.92) 100%)'
              : 'var(--bg-surface-elevated)',
            border: theme === 'dark'
              ? '1px solid rgba(56, 189, 248, 0.25)'
              : '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '22px',
            boxShadow: theme === 'dark'
              ? '0 24px 48px rgba(0, 0, 0, 0.55), 0 0 24px rgba(56, 189, 248, 0.08)'
              : 'var(--shadow-lg)',
            color: 'var(--text-main)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          {/* Window Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }}></span>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
              <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                🌐 Public Collection • Sci-Fi Favorites
              </span>
            </div>
            <span className="badge-pill badge-rating" style={{ fontSize: '0.72rem' }}>
              3 titles
            </span>
          </div>

          {/* Mini Watchlist Cards with Live TMDB Posters */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {SHOWCASE_TITLES.map((item) => {
              const posterUrl = posters[item.tmdbId];
              return (
                <div
                  key={item.title}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      height: '150px',
                      background: posterUrl
                        ? `linear-gradient(to bottom, rgba(15, 23, 42, 0.15) 0%, rgba(15, 23, 42, 0.92) 100%), url(${posterUrl}) center/cover no-repeat`
                        : item.bg,
                      padding: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`badge-pill ${item.mediaType === 'TV' ? 'badge-tv' : 'badge-movie'}`} style={{ fontSize: '0.6rem', padding: '2px 6px' }}>
                        {item.mediaType}
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fbbf24', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
                        ★ {item.score}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}>
                      {item.title}
                    </div>
                  </div>
                  <div style={{ padding: '7px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>{item.year}</span>
                    <span style={{ fontSize: '0.66rem', color: 'var(--accent-cyan, #0284c7)', fontWeight: 700 }}>{item.status}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mini Community Review */}
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2px' }}>
                Latest Community Review • <strong style={{ color: 'var(--text-main)' }}>@cinephile</strong>
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-main)', fontWeight: 500 }}>
                "Unforgettable score and visuals — a must-watch on the big screen."
              </div>
            </div>
            <span style={{ color: 'var(--accent-amber)', fontWeight: 800, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
              ★ 10/10
            </span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ marginBottom: '28px' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '6px' }}>
            Why Use CineTrack?
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', margin: 0 }}>
            Everything you need to track what you watch and discover what's next.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '18px'
          }}
        >
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>🔍</div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '8px' }}>
              Live TMDB Discovery
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
              Search movies and TV series instantly with posters, cast, synopses, and community reviews.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>📌</div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '8px' }}>
              Smart Watchlists
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
              Create multiple collections, update watch status (Plan to Watch, Watching, Completed), and copy titles across lists.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>🌐</div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '8px' }}>
              Social Cinephile Hub
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
              Follow friends, explore public watchlists, read member ratings, and save their recommendations to your own lists.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        className="glass-card"
        style={{
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px'
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '4px' }}>
            Ready to build your watchlist?
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>
            Sign in or create a free account in seconds.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '11px 24px', fontWeight: 700 }}
          onClick={onGetStarted}
        >
          Sign In / Create Account →
        </button>
      </section>

      <Footer />
    </div>
  );
}
