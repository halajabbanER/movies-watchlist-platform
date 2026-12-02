-- ========================================================
-- Database Schema: Movie & Series Watchlist Platform
-- Student ID: 2121221350
-- Course: BLM22441 Web Tasarımı ve Programlama
-- Target Database: MySQL 8.0+ / AWS RDS MySQL 8.0+
-- ========================================================

CREATE DATABASE IF NOT EXISTS movies
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE movies;

-- --------------------------------------------------------
-- 1. Table: users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('ROLE_USER', 'ROLE_ADMIN') NOT NULL DEFAULT 'ROLE_USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 2. Table: watchlists
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS watchlists (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_watchlists_user_id (user_id),
    INDEX idx_watchlists_is_public (is_public),
    CONSTRAINT fk_watchlists_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 3. Table: watchlist_items
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS watchlist_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    watchlist_id BIGINT NOT NULL,
    tmdb_id BIGINT NOT NULL,
    media_type ENUM('MOVIE', 'TV') NOT NULL,
    title VARCHAR(255) NOT NULL,
    poster_path VARCHAR(255),
    status ENUM('PLAN_TO_WATCH', 'WATCHING', 'COMPLETED', 'DROPPED') NOT NULL DEFAULT 'PLAN_TO_WATCH',
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_items_watchlist_status (watchlist_id, status),
    CONSTRAINT fk_items_watchlist
        FOREIGN KEY (watchlist_id) REFERENCES watchlists(id)
        ON DELETE CASCADE,
    CONSTRAINT uq_watchlist_media
        UNIQUE (watchlist_id, tmdb_id, media_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 4. Table: reviews
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    tmdb_id BIGINT NOT NULL,
    media_type ENUM('MOVIE', 'TV') NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 10),
    content TEXT NOT NULL,
    is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_reviews_media_hidden (tmdb_id, media_type, is_hidden),
    INDEX idx_reviews_user_id (user_id),
    INDEX idx_reviews_is_flagged (is_flagged),
    CONSTRAINT fk_reviews_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 5. Table: follows
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS follows (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    follower_id BIGINT NOT NULL,
    following_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_follows_following_id (following_id),
    CONSTRAINT fk_follows_follower
        FOREIGN KEY (follower_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_follows_following
        FOREIGN KEY (following_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT uq_user_follow
        UNIQUE (follower_id, following_id),
    CONSTRAINT chk_no_self_follow
        CHECK (follower_id <> following_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
