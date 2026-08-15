package com.anime.staticdata.model;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "details")
public class Details {

    @Id
    @Column(name = "mal_id")
    private Integer malId;

    @Column(name = "title")
    private String title;

    @Column(name = "title_japanese")
    private String titleJapanese;

    @Column(name = "url")
    private String url;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "type")
    private String type;

    @Column(name = "status")
    private String status;

    @Column(name = "score")
    private Double score;

    @Column(name = "scored_by")
    private Integer scoredBy;

    @Column(name = "start_date")
    private String startDate;

    @Column(name = "end_date")
    private String endDate;

    @Column(name = "synopsis", columnDefinition = "TEXT")
    private String synopsis;

    @Column(name = "rank")
    private Integer rank;

    @Column(name = "popularity")
    private Integer popularity;

    @Column(name = "members")
    private Integer members;

    @Column(name = "favorites")
    private Integer favorites;

    @Column(name = "genres", columnDefinition = "TEXT")
    private String genres;

    @Column(name = "studios", columnDefinition = "TEXT")
    private String studios;

    @Column(name = "themes", columnDefinition = "TEXT")
    private String themes;

    @Column(name = "demographics", columnDefinition = "TEXT")
    private String demographics;

    @Column(name = "source")
    private String source;

    @Column(name = "rating")
    private String rating;

    @Column(name = "episodes")
    private Integer episodes;

    @Column(name = "season")
    private String season;

    @Column(name = "year")
    private Integer year;

    @Column(name = "producers", columnDefinition = "TEXT")
    private String producers;

    @Column(name = "explicit_genres", columnDefinition = "TEXT")
    private String explicitGenres;

    @Column(name = "licensors", columnDefinition = "TEXT")
    private String licensors;

    @Column(name = "streaming", columnDefinition = "TEXT")
    private String streaming;

    public Integer getMalId() { return malId; }
    public void setMalId(Integer malId) { this.malId = malId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getTitleJapanese() { return titleJapanese; }
    public void setTitleJapanese(String titleJapanese) { this.titleJapanese = titleJapanese; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }

    public Integer getScoredBy() { return scoredBy; }
    public void setScoredBy(Integer scoredBy) { this.scoredBy = scoredBy; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getSynopsis() { return synopsis; }
    public void setSynopsis(String synopsis) { this.synopsis = synopsis; }

    public Integer getRank() { return rank; }
    public void setRank(Integer rank) { this.rank = rank; }

    public Integer getPopularity() { return popularity; }
    public void setPopularity(Integer popularity) { this.popularity = popularity; }

    public Integer getMembers() { return members; }
    public void setMembers(Integer members) { this.members = members; }

    public Integer getFavorites() { return favorites; }
    public void setFavorites(Integer favorites) { this.favorites = favorites; }

    public String getGenres() { return genres; }
    public void setGenres(String genres) { this.genres = genres; }

    public String getStudios() { return studios; }
    public void setStudios(String studios) { this.studios = studios; }

    public String getThemes() { return themes; }
    public void setThemes(String themes) { this.themes = themes; }

    public String getDemographics() { return demographics; }
    public void setDemographics(String demographics) { this.demographics = demographics; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getRating() { return rating; }
    public void setRating(String rating) { this.rating = rating; }

    public Integer getEpisodes() { return episodes; }
    public void setEpisodes(Integer episodes) { this.episodes = episodes; }

    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }

    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }

    public String getProducers() { return producers; }
    public void setProducers(String producers) { this.producers = producers; }

    public String getExplicitGenres() { return explicitGenres; }
    public void setExplicitGenres(String explicitGenres) { this.explicitGenres = explicitGenres; }

    public String getLicensors() { return licensors; }
    public void setLicensors(String licensors) { this.licensors = licensors; }

    public String getStreaming() { return streaming; }
    public void setStreaming(String streaming) { this.streaming = streaming; }
}
