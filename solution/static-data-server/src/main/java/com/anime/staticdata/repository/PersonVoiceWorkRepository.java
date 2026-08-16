package com.anime.staticdata.repository;

import com.anime.staticdata.model.PersonVoiceWork;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PersonVoiceWorkRepository extends JpaRepository<PersonVoiceWork, Long> {
    List<PersonVoiceWork> findByPersonMalId(Integer personMalId);
    List<PersonVoiceWork> findByAnimeMalId(Integer animeMalId);
    List<PersonVoiceWork> findByCharacterMalId(Integer characterMalId);
}
