package com.movies.repository;

import com.movies.entity.Watchlist;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WatchlistRepository extends JpaRepository<Watchlist, Long> {

    @EntityGraph(attributePaths = {"user"})
    List<Watchlist> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"user"})
    List<Watchlist> findByUserIdAndIsPublicTrue(Long userId);

    @EntityGraph(attributePaths = {"user"})
    List<Watchlist> findByIsPublicTrue();
}