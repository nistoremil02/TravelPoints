package demo.backend.repositories;

import demo.backend.entities.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PersonRepository extends JpaRepository<Person, UUID> {
    Optional<Person> findPersonById(UUID id);
    Optional<Person> findPersonByEmail(String email);
}
