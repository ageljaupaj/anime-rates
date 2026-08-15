package com.anime.staticdata.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "character_nicknames")
public class CharacterNickname {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "character_mal_id")
    private Integer characterMalId;

    @Column(name = "nickname")
    private String nickname;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getCharacterMalId() { return characterMalId; }
    public void setCharacterMalId(Integer characterMalId) { this.characterMalId = characterMalId; }

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }
}
