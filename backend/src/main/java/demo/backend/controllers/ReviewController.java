package demo.backend.controllers;

import demo.backend.dtos.*;
import demo.backend.entities.Review;
import demo.backend.repositories.ReviewRepository;
import demo.backend.services.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@CrossOrigin("*")
@RequestMapping(value = "/tourist")
public class ReviewController {
    private final ReviewService reviewService;
    private final ReviewRepository reviewRepository;


    @Autowired
    public ReviewController(ReviewService reviewService, ReviewRepository reviewRepository) {
        this.reviewService = reviewService;
        this.reviewRepository = reviewRepository;
    }

    @PostMapping("/createReview")
    public ResponseEntity<String> createReview(@RequestBody CreateReviewDTO createReviewDTO) {
        System.out.println(createReviewDTO);
        try {
            // Apelarea service-ului pentru a salva recenzia
            ReviewDTO reviewDTO = reviewService.addReview(createReviewDTO);

            // Dacă recenzia a fost salvată cu succes, returnăm un mesaj de succes
            if (reviewDTO.getReview() != null) {
                return new ResponseEntity<>(reviewDTO.getMsg(), HttpStatus.CREATED);
            } else {
                return new ResponseEntity<>(reviewDTO.getMsg(), HttpStatus.BAD_REQUEST);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Eroare la salvarea recenziei: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/hasReview")
    public ResponseEntity<Optional<Review>> hasReview(@RequestParam UUID id, @RequestParam UUID attractionId) {
        Optional<Review> exists = reviewRepository.findByUserIdAndObjectiveId(id, attractionId);
        return ResponseEntity.ok(exists);
    }

    @GetMapping("/attraction/reviews")
    public ResponseEntity<List<ReviewFetchDTO>> getReviewsForAttraction(@RequestParam UUID attractionId) {
        List<Review> reviews = reviewRepository.findByObjectiveId(attractionId);
        List<ReviewFetchDTO> reviewDTOs = reviews.stream()
                .map(review -> new ReviewFetchDTO(
                        review.getComment(),
                        review.getRating(),
                        review.getUser().getName()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(reviewDTOs);
    }

    @GetMapping("/attraction/review")
    public ResponseEntity<ReviewFetchDTO> getReviewForAttractionByUser(
            @RequestParam UUID attractionId,
            @RequestParam UUID id) {

        Review review = reviewRepository.findByObjectiveIdAndUserId(attractionId, id);
        if (review == null) {
            return ResponseEntity.notFound().build();
        }

        ReviewFetchDTO dto = new ReviewFetchDTO(
                review.getComment(),
                review.getRating(),
                review.getUser().getName()
        );
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/editReview")
    public ResponseEntity<String> editReview(@RequestBody CreateReviewDTO editReviewDTO) {
        try {
            ReviewDTO reviewDTO = reviewService.editReview(editReviewDTO);
            if (reviewDTO.getReview() != null) {
                return ResponseEntity.ok(reviewDTO.getMsg());
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(reviewDTO.getMsg());
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Eroare la actualizarea recenziei.");
        }
    }

}
