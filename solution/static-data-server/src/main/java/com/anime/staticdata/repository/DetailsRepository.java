package com.anime.staticdata.repository;

import com.anime.staticdata.model.Details;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DetailsRepository extends JpaRepository<Details, Integer> {
    Page<Details> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<Details> findByGenresContainingIgnoreCase(String genre, Pageable pageable);
    Page<Details> findByScoreIsNotNullOrderByScoreDesc(Pageable pageable);
}
