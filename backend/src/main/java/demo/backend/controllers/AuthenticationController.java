package demo.backend.controllers;

import demo.backend.dtos.*;
import demo.backend.entities.Review;
import demo.backend.repositories.ReviewRepository;
import demo.backend.services.JWTService;
import demo.backend.services.ObjectiveService;
import demo.backend.services.OfferService;
import demo.backend.services.PersonService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@CrossOrigin("*")
@RequestMapping("/auth")
public class AuthenticationController {
    private final JWTService jwtService;
    private final PersonService personService;
    private final ObjectiveService objectiveService;
    private final ReviewRepository reviewRepository;
    private final OfferService offerService;

    public AuthenticationController(JWTService jwtService, PersonService personService, ObjectiveService objectiveService, ReviewRepository reviewRepository, OfferService offerService) {
        this.jwtService = jwtService;
        this.personService = personService;
        this.objectiveService = objectiveService;
        this.reviewRepository = reviewRepository;
        this.offerService = offerService;
    }

    @PostMapping("/create-admin")
    public ResponseEntity<PersonDTO> createAdmin(@RequestBody AdminDTO createAdminDTO){
        PersonDTO personDTO = personService.createAdmin(createAdminDTO);
        if ("Administratorul a fost creat cu success!".equals(personDTO.getMsg())) {
            return new ResponseEntity<>(personDTO, HttpStatus.CREATED);
        } else {
            return new ResponseEntity<>(personDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody SignUpDTO signUpDTO){
        PersonDTO personDTO = personService.registerPerson(signUpDTO);
        if ("Contul a fost creat cu succes!".equals(personDTO.getMsg())) {
            return new ResponseEntity<>(personDTO.getMsg(), HttpStatus.CREATED);
        } else {
            return new ResponseEntity<>(personDTO.getMsg(), HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<PersonDTO> login(@RequestBody SignInDTO signInDTO){
        PersonDTO personDTO = personService.login(signInDTO);

        if ("Contul a fost conectat cu succes!".equals(personDTO.getMsg())) {
            String jwtToken = jwtService.generateToken(personDTO.getPerson());
            personDTO.setToken(jwtToken);
            personDTO.setExpiresIn(jwtService.getExpirationTime());

            return new ResponseEntity<>(personDTO, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(personDTO, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        jwtService.blacklistToken(token);
        return new ResponseEntity<>("Contul a fost deconectat cu succes!", HttpStatus.OK);
    }

    @GetMapping("/getObjectives")
    public ResponseEntity<List<ObjectiveWithRatingDTO>> getObjective(){
        List<ObjectiveWithRatingDTO> objectiveWithRatingDTOs = objectiveService.getObjectivesSortedDescByRating();
        return new ResponseEntity<>(objectiveWithRatingDTOs, HttpStatus.OK);
    }

    @GetMapping("/getCategories")
    public ResponseEntity<List<String>> getCategories() {
        List<String> categories = objectiveService.getCategories();
        return new ResponseEntity<>(categories, HttpStatus.OK);
    }

    @PostMapping("/filterObjectives")
    public ResponseEntity<List<ObjectiveWithRatingDTO>> searchObjectives(
            @RequestBody SearchObjectivesDTO searchObjectivesDTO) {

        List<ObjectiveWithRatingDTO> objectives = objectiveService.searchObjectives(searchObjectivesDTO);
        return new ResponseEntity<>(objectives, HttpStatus.OK);
    }

    @GetMapping("/getObjective/{objectiveId}")
    public ResponseEntity<ObjectiveWithRatingAndMessageDTO> getObjectiveById(@PathVariable UUID objectiveId){
        ObjectiveWithRatingAndMessageDTO objectiveWithRatingAndMessageDTO = objectiveService.findObjectiveById(objectiveId);
        if ("Obiectivul cu ID-ul căutat a fost găsit".equals(objectiveWithRatingAndMessageDTO.getMsg())) {
            return new ResponseEntity<>(objectiveWithRatingAndMessageDTO, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(objectiveWithRatingAndMessageDTO, HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/forgotPassword")
    public ResponseEntity<String> requestPasswordReset(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String message = personService.checkEmail(email);

        if (message.equals("Formatul email-ului nu este valid!")) {
            return new ResponseEntity<>("Formatul email-ului nu este valid!", HttpStatus.BAD_REQUEST);
        }
        else if(message.equals("Nu există un cont cu acest email!"))
        {
            return new ResponseEntity<>("Nu există un cont cu acest email!", HttpStatus.BAD_REQUEST);
        } else {
            return new ResponseEntity<>("Cererea de schimbare a parolei a fost trimisa pe email!", HttpStatus.OK);
        }
    }

    @PostMapping("/resetPassword")
    public ResponseEntity<String> resetPassword(@RequestBody ResetPasswordDTO dto) {
        String result = personService.resetPassword(dto);
        if (result.equals("Parola a fost resetată cu succes!")) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @PostMapping("/sendContactEmail")
    public ResponseEntity<String> sendContactEmail(@RequestBody ContactEmailUserDTO contactEmail) {
        String message = personService.sendContactEmailUser(contactEmail);
        if (message.equals("Emailul a fost trimis cu succes!")) {
            return new ResponseEntity<>(message, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(message, HttpStatus.BAD_REQUEST);
        }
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
