package com.anime.staticdata.repository;

import com.anime.staticdata.model.PersonAnimeWork;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PersonAnimeWorkRepository extends JpaRepository<PersonAnimeWork, Long> {
    List<PersonAnimeWork> findByPersonMalId(Integer personMalId);
}
