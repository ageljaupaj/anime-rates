package com.anime.staticdata.repository;

import com.anime.staticdata.model.CharacterNickname;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CharacterNicknameRepository extends JpaRepository<CharacterNickname, Long> {
    List<CharacterNickname> findByCharacterMalId(Integer characterMalId);
}
