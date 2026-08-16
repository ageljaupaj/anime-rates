package com.anime.staticdata.controller;

import com.anime.staticdata.model.Character;
import com.anime.staticdata.model.CharacterAnimeWork;
import com.anime.staticdata.model.CharacterNickname;
import com.anime.staticdata.repository.CharacterAnimeWorkRepository;
import com.anime.staticdata.repository.CharacterNicknameRepository;
import com.anime.staticdata.repository.CharacterRepository;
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
@RequestMapping("/api/characters")
@Tag(name = "Characters", description = "Endpoints for anime character data")
public class CharacterController {

    private final CharacterRepository characterRepository;
    private final CharacterAnimeWorkRepository characterAnimeWorkRepository;
    private final CharacterNicknameRepository characterNicknameRepository;

    @Autowired
    public CharacterController(CharacterRepository characterRepository,
                                CharacterAnimeWorkRepository characterAnimeWorkRepository,
                                CharacterNicknameRepository characterNicknameRepository) {
        this.characterRepository = characterRepository;
        this.characterAnimeWorkRepository = characterAnimeWorkRepository;
        this.characterNicknameRepository = characterNicknameRepository;
    }

    // fetches all characters with pagination enabled by default.
    @Operation(summary = "Get all characters", description = "Returns a paginated list of all anime characters")
    @GetMapping
    public Page<Character> getAllCharacters(@PageableDefault(size = 20) Pageable pageable) {
        return characterRepository.findAll(pageable);
    }

    // looks up a single character by id. returns a 404 error if they don't exist.
    @Operation(summary = "Get character by id", description = "Returns a single character by character_mal_id")
    @GetMapping("/{id}")
    public ResponseEntity<Character> getCharacterById(@PathVariable("id") Long id) {
        return characterRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // searches for characters by name, ignoring case so capitalization doesn't matter.
    @Operation(summary = "Search characters by name", description = "Returns a paginated list of characters whose name contains the given term")
    @GetMapping("/search")
    public Page<Character> searchCharactersByName(@RequestParam("name") String name,
                                                    @PageableDefault(size = 20) Pageable pageable) {
        return characterRepository.findByNameContainingIgnoreCase(name, pageable);
    }

    // gets the list of anime this character has appeared in.
    @Operation(summary = "Get anime works for a character", description = "Returns all anime works associated with a character_mal_id")
    @GetMapping("/anime-works")
    public List<CharacterAnimeWork> getAnimeWorksByCharacter(@RequestParam("character_mal_id") Integer characterMalId) {
        return characterAnimeWorkRepository.findByCharacterMalId(characterMalId);
    }

    // gets all known nicknames or aliases for a specific character.
    @Operation(summary = "Get nicknames for a character", description = "Returns all nicknames associated with a character_mal_id")
    @GetMapping("/nicknames")
    public List<CharacterNickname> getNicknamesByCharacter(@RequestParam("character_mal_id") Integer characterMalId) {
        return characterNicknameRepository.findByCharacterMalId(characterMalId);
    }
}
