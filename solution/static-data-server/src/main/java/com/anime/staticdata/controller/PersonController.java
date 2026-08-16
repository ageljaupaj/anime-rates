package com.anime.staticdata.controller;

import com.anime.staticdata.model.PersonAlternateName;
import com.anime.staticdata.model.PersonAnimeWork;
import com.anime.staticdata.model.PersonDetails;
import com.anime.staticdata.model.PersonVoiceWork;
import com.anime.staticdata.repository.PersonAlternateNameRepository;
import com.anime.staticdata.repository.PersonAnimeWorkRepository;
import com.anime.staticdata.repository.PersonDetailsRepository;
import com.anime.staticdata.repository.PersonVoiceWorkRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/persons")
@Tag(name = "Persons", description = "Endpoints for person/staff data")
public class PersonController {

    private final PersonDetailsRepository personDetailsRepository;
    private final PersonAlternateNameRepository personAlternateNameRepository;
    private final PersonAnimeWorkRepository personAnimeWorkRepository;
    private final PersonVoiceWorkRepository personVoiceWorkRepository;

    @Autowired
    public PersonController(PersonDetailsRepository personDetailsRepository,
                             PersonAlternateNameRepository personAlternateNameRepository,
                             PersonAnimeWorkRepository personAnimeWorkRepository,
                             PersonVoiceWorkRepository personVoiceWorkRepository) {
        this.personDetailsRepository = personDetailsRepository;
        this.personAlternateNameRepository = personAlternateNameRepository;
        this.personAnimeWorkRepository = personAnimeWorkRepository;
        this.personVoiceWorkRepository = personVoiceWorkRepository;
    }

    // fetches a paginated list of all staff and voice actors.
    @Operation(summary = "Get all persons", description = "Returns a paginated list of all persons")
    @GetMapping
    public Page<PersonDetails> getAllPersons(@PageableDefault(size = 20) Pageable pageable) {
        return personDetailsRepository.findAll(pageable);
    }

    // looks up a specific person by their id.
    @Operation(summary = "Get person by id", description = "Returns a single person by person_mal_id")
    @GetMapping("/{id}")
    public ResponseEntity<PersonDetails> getPersonById(@PathVariable("id") Integer id) {
        return personDetailsRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // text search for a person's name. ignores capitalization.
    @Operation(summary = "Search persons by name", description = "Returns a paginated list of persons whose name contains the given term")
    @GetMapping("/search")
    public Page<PersonDetails> searchPersonsByName(@RequestParam("name") String name,
                                                     @PageableDefault(size = 20) Pageable pageable) {
        return personDetailsRepository.findByNameContainingIgnoreCase(name, pageable);
    }

    // gets alternate names or aliases for a person.
    @Operation(summary = "Get alternate names for a person", description = "Returns all alternate names associated with a person_mal_id")
    @GetMapping("/alternate-names")
    public List<PersonAlternateName> getAlternateNamesByPerson(@RequestParam("person_mal_id") Integer personMalId) {
        return personAlternateNameRepository.findByPersonMalId(personMalId);
    }

    // gets a list of anime the person worked on as staff (directors, animators, etc).
    @Operation(summary = "Get anime works for a person", description = "Returns all anime works associated with a person_mal_id")
    @GetMapping("/anime-works")
    public List<PersonAnimeWork> getAnimeWorksByPerson(@RequestParam("person_mal_id") Integer personMalId) {
        return personAnimeWorkRepository.findByPersonMalId(personMalId);
    }

    // gets the voice acting roles for this person, including the character and language.
    @Operation(summary = "Get voice works for a person", description = "Returns all voice acting roles associated with a person_mal_id")
    @GetMapping("/voice-works")
    public List<PersonVoiceWork> getVoiceWorksByPerson(@RequestParam("person_mal_id") Integer personMalId) {
        return personVoiceWorkRepository.findByPersonMalId(personMalId);
    }
}
