package demo.backend.repositories;

import demo.backend.entities.Objective;
import demo.backend.entities.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {
    List<Review> findAllByObjective(Objective objective);
    Optional<Review> findByUserIdAndObjectiveId(UUID userId, UUID objectiveId);
    List<Review> findByObjectiveId(UUID id);
    List<Review> findByDateTimeGreaterThanEqualAndDateTimeLessThan(LocalDateTime start, LocalDateTime end);
    Review findByObjectiveIdAndUserId(UUID objectiveId, UUID userId);

}