package demo.backend.services;

import demo.backend.dtos.*;
import demo.backend.entities.Objective;
import demo.backend.entities.Offer;
import demo.backend.repositories.ObjectiveRepository;
import demo.backend.repositories.OfferRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class OfferService {
    private final OfferRepository offerRepository;
    private final ObjectiveRepository objectiveRepository;

    @Autowired
    public OfferService(OfferRepository offerRepository, ObjectiveRepository objectiveRepository) {
        this.offerRepository = offerRepository;
        this.objectiveRepository = objectiveRepository;
    }

    public OfferDTO createOffer(CreateOfferDTO createOfferDTO) {
        OfferDTO offerDTO = new OfferDTO();

        // Verifică dacă obiectivul există
        UUID objectiveId = createOfferDTO.getId_objective();
        Optional<Objective> objectiveOptional = objectiveRepository.findById(objectiveId);
        if (objectiveOptional.isEmpty()) {
            offerDTO.setMsg("Obiectivul pentru care se dorește crearea unei oferte, nu există!");
            return offerDTO;
        }

        Objective objective = objectiveOptional.get();

        // Verific dacă există vreo ofertă care se suprapune ca interval
        List<Offer> existingOffers = offerRepository.findAllByObjective(objective);
        for (Offer existing : existingOffers) {
            boolean overlaps =
                    !(createOfferDTO.getEndDate().isBefore(existing.getStartDate()) ||
                            createOfferDTO.getStartDate().isAfter(existing.getEndDate()));

            if (overlaps) {
                offerDTO.setMsg("Obiectivul are deja o ofertă care se suprapune cu perioada selectată!");
                return offerDTO;
            }
        }

        // Creează și salvează oferta
        Offer newOffer = new Offer();
        newOffer.setDiscount(createOfferDTO.getDiscount());
        newOffer.setStartDate(createOfferDTO.getStartDate());
        newOffer.setEndDate(createOfferDTO.getEndDate());
        newOffer.setObjective(objective);

        offerRepository.save(newOffer);
        offerDTO.setOffer(newOffer);
        offerDTO.setMsg("Oferta a fost creată cu succes!");

        return offerDTO;
    }

    public String editOffer(UpdateOfferDTO updateOfferDTO) {
        // Verifică dacă oferta există
        Optional<Offer> offerOptional = offerRepository.findById(updateOfferDTO.getOffer().getId());
        if (offerOptional.isEmpty()) {
            return "Oferta nu există!";
        }

        Offer offer = offerOptional.get();

        // Verifică și setează obiectivul dacă este furnizat
        if (updateOfferDTO.getOffer().getObjective() != null) {
            UUID objectiveId = updateOfferDTO.getOffer().getObjective().getId();
            Optional<Objective> objectiveOptional = objectiveRepository.findById(objectiveId);
            if (objectiveOptional.isEmpty()) {
                return "Obiectivul specificat nu există!";
            }
            offer.setObjective(objectiveOptional.get());
        }

        // Verifică suprapunerea cu alte oferte (dacă s-au furnizat datele)
        if (updateOfferDTO.getOffer().getStartDate() != null && updateOfferDTO.getOffer().getEndDate() != null && offer.getObjective() != null) {
            List<Offer> existingOffers = offerRepository.findAllByObjective(offer.getObjective());
            for (Offer existing : existingOffers) {
                if (!existing.getId().equals(offer.getId())) {
                    boolean overlaps =
                            !(updateOfferDTO.getOffer().getEndDate().isBefore(existing.getStartDate()) ||
                                    updateOfferDTO.getOffer().getStartDate().isAfter(existing.getEndDate()));
                    if (overlaps) {
                        return "Există deja o altă ofertă care se suprapune cu perioada selectată!";
                    }
                }
            }
        }

        // Update doar dacă valorile noi nu sunt nule
        if (updateOfferDTO.getDiscount() != null) {
            offer.setDiscount(updateOfferDTO.getDiscount());
        }
        if (updateOfferDTO.getOffer().getStartDate() != null) {
            offer.setStartDate(updateOfferDTO.getOffer().getStartDate());
        }
        if (updateOfferDTO.getOffer().getEndDate() != null) {
            offer.setEndDate(updateOfferDTO.getOffer().getEndDate());
        }

        offerRepository.save(offer);

        return "Oferta a fost actualizată cu succes!";
    }

    public String deleteActiveOffer(UUID objectiveId) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(objectiveId);
        if (objectiveOptional.isEmpty()) {
            return "Obiectivul nu există!";
        }

        Objective objective = objectiveOptional.get();
        List<Offer> offers = offerRepository.findAllByObjective(objective);

        LocalDate today = LocalDate.now();

        for (Offer offer : offers) {
            if (!offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today)) {
                offerRepository.delete(offer);
                return "Oferta activă a fost ștearsă cu succes!";
            }
        }

        return "Nu există nicio ofertă activă pentru acest obiectiv!";
    }

    public OfferFetchDTO getActiveOfferByObjectiveId(UUID objectiveId) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(objectiveId);
        if (objectiveOptional.isEmpty()) {
            return null;
        }

        Objective objective = objectiveOptional.get();
        List<Offer> offers = offerRepository.findAllByObjective(objective);
        LocalDate today = LocalDate.now();

        for (Offer offer : offers) {
            if (!offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today)) {
                OfferFetchDTO dto = new OfferFetchDTO();
                dto.setId(offer.getId());
                dto.setDiscount(offer.getDiscount());
                dto.setStartDate(offer.getStartDate());
                dto.setEndDate(offer.getEndDate());
                dto.setObjective(offer.getObjective());

                if (offer.getObjective().getPrice() != null && offer.getDiscount() != null) {
                    double price = offer.getObjective().getPrice();
                    double discount = offer.getDiscount();
                    double newPrice = price - (price * discount / 100);
                    dto.setNewPrice(newPrice);
                }

                return dto;
            }
        }

        return null;
    }

}
