package com.anime.staticdata.repository;

import com.anime.staticdata.model.PersonAlternateName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PersonAlternateNameRepository extends JpaRepository<PersonAlternateName, Long> {
    List<PersonAlternateName> findByPersonMalId(Integer personMalId);
}
