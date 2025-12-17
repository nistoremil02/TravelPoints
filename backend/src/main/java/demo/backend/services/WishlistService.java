package demo.backend.services;

import demo.backend.dtos.WishlistDTO;
import demo.backend.entities.Objective;
import demo.backend.entities.Person;
import demo.backend.entities.Wishlist;
import demo.backend.repositories.ObjectiveRepository;
import demo.backend.repositories.PersonRepository;
import demo.backend.repositories.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class WishlistService {
    private final WishlistRepository wishlistRepository;
    private final PersonRepository personRepository;
    private final ObjectiveRepository objectiveRepository;

    @Autowired
    public WishlistService(WishlistRepository wishlistRepository, PersonRepository personRepository, ObjectiveRepository objectiveRepository) {
        this.wishlistRepository = wishlistRepository;
        this.personRepository = personRepository;
        this.objectiveRepository = objectiveRepository;
    }

    public String createWishlist(WishlistDTO wishlistDTO) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(wishlistDTO.getId_objective());
        if (objectiveOptional.isEmpty()) {
            return "Obiectivul turistic pe care vreti să il adaugati la favorite nu există!";
        }
        Objective objective = objectiveOptional.get();
        Optional<Person> personOptional = personRepository.findPersonById(wishlistDTO.getId_user());
        if (personOptional.isEmpty()) {
            return "Nu sunteti un utilizator eligibil!";
        }
        Person person = personOptional.get();

        Wishlist existingWishlist = wishlistRepository.findWishlistByObjectiveIdAndUserId(wishlistDTO.getId_objective(), wishlistDTO.getId_user());
        if (existingWishlist != null) {
            return "Obiectivul turistic pe care vreti să il adaugati la favorite există deja!";
        }

        Wishlist newWishlist = new Wishlist();
        newWishlist.setObjective(objective);
        newWishlist.setUser(person);

        wishlistRepository.save(newWishlist);
        return "Obiectivul turistic a fost adăugat la favorite!";
    }

    public String deleteWishlist(WishlistDTO wishlistDTO) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(wishlistDTO.getId_objective());
        if (objectiveOptional.isEmpty()) {
            return "Obiectivul turistic pe care vreti să il scoateti de la favorite nu există!";
        }
        Optional<Person> personOptional = personRepository.findPersonById(wishlistDTO.getId_user());
        if (personOptional.isEmpty()) {
            return "Nu sunteti un utilizator eligibil!";
        }

        Wishlist existingWishlist = wishlistRepository.findWishlistByObjectiveIdAndUserId(wishlistDTO.getId_objective(), wishlistDTO.getId_user());
        if (existingWishlist == null) {
            return "Obiectivul turistic pe care vreti să il scoateti de la favorite nu se află deja la favorite!";
        }

        wishlistRepository.delete(existingWishlist);
        return "Obiectivul turistic a fost scos de la favorite!";
    }
}