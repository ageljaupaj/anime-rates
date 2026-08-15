package com.anime.staticdata.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "person_alternate_names")
public class PersonAlternateName {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "person_mal_id")
    private Integer personMalId;

    @Column(name = "alt_name")
    private String altName;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getPersonMalId() { return personMalId; }
    public void setPersonMalId(Integer personMalId) { this.personMalId = personMalId; }

    public String getAltName() { return altName; }
    public void setAltName(String altName) { this.altName = altName; }
}
