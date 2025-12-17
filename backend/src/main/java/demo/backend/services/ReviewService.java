package demo.backend.services;

import demo.backend.dtos.*;
import demo.backend.entities.Objective;
import demo.backend.entities.Person;
import demo.backend.entities.Review;
import demo.backend.repositories.ObjectiveRepository;
import demo.backend.repositories.PersonRepository;
import demo.backend.repositories.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final ObjectiveRepository objectiveRepository;
    private final PersonRepository personRepository;


    @Autowired
    public ReviewService(ReviewRepository reviewRepository, ObjectiveRepository objectiveRepository, PersonRepository personRepository) {
        this.reviewRepository = reviewRepository;
        this.objectiveRepository = objectiveRepository;
        this.personRepository = personRepository;
    }

    @Transactional
    public ReviewDTO addReview(CreateReviewDTO createReviewDTO) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(createReviewDTO.getId_objective());
        Optional<Person> personOptional = personRepository.findById(createReviewDTO.getId_user());

        if (objectiveOptional.isEmpty()) {
            return new ReviewDTO(null, "Obiectivul nu a fost găsit!");
        }

        if (personOptional.isEmpty()) {
            return new ReviewDTO(null, "Utilizatorul nu a fost găsit!");
        }

        Objective objective = objectiveOptional.get();
        Person person = personOptional.get();

        // Verificăm dacă utilizatorul a mai adăugat o recenzie pentru acest obiectiv
        Optional<Review> existingReview = reviewRepository.findByUserIdAndObjectiveId(createReviewDTO.getId_user(), createReviewDTO.getId_objective());

        if (existingReview.isPresent()) {
            return new ReviewDTO(null, "Utilizatorul a mai adăugat o recenzie pentru acest obiectiv.");
        }

        // Creăm o nouă recenzie
        Review review = new Review();
        review.setUser(person);
        review.setObjective(objective);
        review.setRating(createReviewDTO.getRating());
        review.setComment(createReviewDTO.getComment());
        review.setDateTime(LocalDateTime.now()); // presupunem că ai un câmp pentru data creării

        reviewRepository.save(review);

        return new ReviewDTO(review, "Recenzia a fost adăugată cu succes!");
    }

    public ReviewDTO editReview(CreateReviewDTO editReviewDTO) {
        Optional<Review> optionalReview = reviewRepository
                .findByUserIdAndObjectiveId(editReviewDTO.getId_user(), editReviewDTO.getId_objective());

        if (optionalReview.isEmpty()) {
            return new ReviewDTO(null, "Recenzia nu a fost găsită!");
        }

        Review review = optionalReview.get();
        review.setComment(editReviewDTO.getComment());
        review.setRating(editReviewDTO.getRating());
        review.setDateTime(LocalDateTime.now());

        reviewRepository.save(review);

        return new ReviewDTO(review, "Recenzia a fost modificată cu succes!");
    }

}