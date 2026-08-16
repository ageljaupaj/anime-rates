package com.anime.staticdata.repository;

import com.anime.staticdata.model.PersonDetails;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PersonDetailsRepository extends JpaRepository<PersonDetails, Integer> {
    Page<PersonDetails> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
