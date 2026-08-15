package com.anime.staticdata.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "person_anime_works")
public class PersonAnimeWork {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "person_mal_id")
    private Integer personMalId;

    @Column(name = "position")
    private String position;

    @Column(name = "anime_mal_id")
    private Integer animeMalId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getPersonMalId() { return personMalId; }
    public void setPersonMalId(Integer personMalId) { this.personMalId = personMalId; }

    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }

    public Integer getAnimeMalId() { return animeMalId; }
    public void setAnimeMalId(Integer animeMalId) { this.animeMalId = animeMalId; }
}
