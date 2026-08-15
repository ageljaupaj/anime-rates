package com.anime.staticdata.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "character_anime_works")
public class CharacterAnimeWork {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "anime_mal_id")
    private Integer animeMalId;

    @Column(name = "character_mal_id")
    private Integer characterMalId;

    @Column(name = "character_name")
    private String characterName;

    @Column(name = "role")
    private String role;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getAnimeMalId() { return animeMalId; }
    public void setAnimeMalId(Integer animeMalId) { this.animeMalId = animeMalId; }

    public Integer getCharacterMalId() { return characterMalId; }
    public void setCharacterMalId(Integer characterMalId) { this.characterMalId = characterMalId; }

    public String getCharacterName() { return characterName; }
    public void setCharacterName(String characterName) { this.characterName = characterName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
