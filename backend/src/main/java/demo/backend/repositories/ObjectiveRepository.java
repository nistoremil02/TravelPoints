package demo.backend.repositories;

import demo.backend.entities.Objective;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ObjectiveRepository extends JpaRepository<Objective, UUID> {
    Objective findObjectiveById(UUID id);
    List<Objective> findByNameContainingIgnoreCaseAndLocationContainingIgnoreCase(String name, String location);
    Optional<Objective> findObjectiveByNameAndLocation(String name, String location);
}
