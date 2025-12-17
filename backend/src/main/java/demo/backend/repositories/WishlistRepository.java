package demo.backend.repositories;

import demo.backend.entities.Objective;
import demo.backend.entities.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, UUID> {
    List<Wishlist> findAllByObjective(Objective objective);
    Wishlist findWishlistByObjectiveIdAndUserId(UUID objectiveId, UUID userId);
}