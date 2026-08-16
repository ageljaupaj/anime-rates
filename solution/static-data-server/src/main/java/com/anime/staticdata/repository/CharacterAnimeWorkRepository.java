package com.anime.staticdata.repository;

import com.anime.staticdata.model.CharacterAnimeWork;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CharacterAnimeWorkRepository extends JpaRepository<CharacterAnimeWork, Long> {
    List<CharacterAnimeWork> findByCharacterMalId(Integer characterMalId);
}
