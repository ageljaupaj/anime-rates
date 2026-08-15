package com.anime.staticdata.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

/**
 * Represents a voice acting role performed by a person in an anime,
 * linking person, anime, character, and language.
 */
@Entity
@Table(name = "person_voice_work")
public class PersonVoiceWork {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "person_mal_id")
    private Integer personMalId;

    @Column(columnDefinition = "TEXT")
    private String role;

    @Column(name = "anime_mal_id")
    private Integer animeMalId;

    @Column(name = "character_mal_id")
    private Integer characterMalId;

    @Column(columnDefinition = "TEXT")
    private String language;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getPersonMalId() { return personMalId; }
    public void setPersonMalId(Integer personMalId) { this.personMalId = personMalId; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Integer getAnimeMalId() { return animeMalId; }
    public void setAnimeMalId(Integer animeMalId) { this.animeMalId = animeMalId; }

    public Integer getCharacterMalId() { return characterMalId; }
    public void setCharacterMalId(Integer characterMalId) { this.characterMalId = characterMalId; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
}
