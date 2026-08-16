package com.anime.staticdata.controller;

import com.anime.staticdata.model.Details;
import com.anime.staticdata.repository.DetailsRepository;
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

@RestController
@RequestMapping("/api/details")
@Tag(name = "Details", description = "Endpoints for anime detail/metadata records")
public class DetailsController {

    private final DetailsRepository detailsRepository;

    @Autowired
    public DetailsController(DetailsRepository detailsRepository) {
        this.detailsRepository = detailsRepository;
    }

    // fetches all anime details with pagination.
    @Operation(summary = "Get all anime details", description = "Returns a paginated list of all anime detail records")
    @GetMapping
    public Page<Details> getAllDetails(@PageableDefault(size = 20) Pageable pageable) {
        return detailsRepository.findAll(pageable);
    }

    // grabs a single anime record or returns a 404 if it's missing.
    @Operation(summary = "Get anime details by id", description = "Returns a single anime detail record by mal_id")
    @GetMapping("/{id}")
    public ResponseEntity<Details> getDetailsById(@PathVariable("id") Integer id) {
        return detailsRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // searches for anime by title string.
    @Operation(summary = "Search anime by title", description = "Returns a paginated list of anime whose title contains the given term")
    @GetMapping("/search")
    public Page<Details> searchDetailsByTitle(@RequestParam("title") String title,
                                                @PageableDefault(size = 20) Pageable pageable) {
        return detailsRepository.findByTitleContainingIgnoreCase(title, pageable);
    }

    // filters anime by a specific genre string.
    @Operation(summary = "Get anime by genre", description = "Returns a paginated list of anime whose genres field contains the given genre")
    @GetMapping("/genre")
    public Page<Details> getDetailsByGenre(@RequestParam("genre") String genre,
                                             @PageableDefault(size = 20) Pageable pageable) {
        return detailsRepository.findByGenresContainingIgnoreCase(genre, pageable);
    }

    // gets the highest scored anime, skipping over anything without a rating.
    @Operation(summary = "Get top rated anime", description = "Returns a paginated list of anime ordered by score descending")
    @GetMapping("/top-rated")
    public Page<Details> getTopRatedDetails(@PageableDefault(size = 20) Pageable pageable) {
        return detailsRepository.findByScoreIsNotNullOrderByScoreDesc(pageable);
    }
}
