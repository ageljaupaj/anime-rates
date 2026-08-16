package com.anime.staticdata.repository;

import com.anime.staticdata.model.Character;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;

public interface CharacterRepository extends JpaRepository<Character, Long> {
    Page<Character> findByNameContainingIgnoreCase(@Param("name") String name, Pageable pageable);
}
