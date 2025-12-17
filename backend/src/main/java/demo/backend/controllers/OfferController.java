package demo.backend.controllers;

import demo.backend.dtos.*;
import demo.backend.entities.Offer;
import demo.backend.services.ObjectiveService;
import demo.backend.services.OfferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@CrossOrigin("*")
@RequestMapping(value = "/offer")
public class OfferController {
    private final OfferService offerService;
    private final ObjectiveService objectiveService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    public OfferController(OfferService offerService, ObjectiveService objectiveService) {
        this.offerService = offerService;
        this.objectiveService = objectiveService;
    }

    @PostMapping("/addOffer")
    public ResponseEntity<String> createOffer(@RequestBody CreateOfferDTO createOfferDTO) {
        // validări, salvare în baza de date...

        OfferDTO offerDTO = offerService.createOffer(createOfferDTO);
        if (offerDTO.getMsg().equals("Oferta a fost creată cu succes!")) {
            objectiveService.notifyUsersAboutNewOffer(offerDTO.getOffer(), messagingTemplate);
            return new ResponseEntity<>(offerDTO.getMsg(), HttpStatus.OK);
        } else {
            return new ResponseEntity<>(offerDTO.getMsg(), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/editOffer")
    public ResponseEntity<String> editOffer(@RequestBody UpdateOfferDTO updateOfferDTO) {
        String message = offerService.editOffer(updateOfferDTO);

        if ("Oferta a fost actualizată cu succes!".equals(message)) {
            return new ResponseEntity<>(message, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(message, HttpStatus.BAD_REQUEST);
        }
    }

    @DeleteMapping("/removeOffer/{objectiveId}")
    public ResponseEntity<String> deleteActiveOffer(@PathVariable UUID objectiveId) {
        String message = offerService.deleteActiveOffer(objectiveId);

        if ("Oferta activă a fost ștearsă cu succes!".equals(message)) {
            return new ResponseEntity<>(message, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(message, HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/findById_objective/{objectiveId}")
    public ResponseEntity<OfferFetchDTO> findActiveOfferByObjectiveId(@PathVariable UUID objectiveId) {
        OfferFetchDTO offer = offerService.getActiveOfferByObjectiveId(objectiveId);

        if (offer != null) {
            return new ResponseEntity<>(offer, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
}
