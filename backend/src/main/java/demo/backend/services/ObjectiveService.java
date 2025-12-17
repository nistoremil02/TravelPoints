package demo.backend.services;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import demo.backend.dtos.*;
import demo.backend.entities.*;
import demo.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.data.geo.Point;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.Metrics;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ObjectiveService {
    private final ObjectiveRepository objectiveRepository;
    private final ReviewRepository reviewRepository;
    private final OfferRepository offerRepository;
    private final WishlistRepository wishlistRepository;

    private static final String LEADERBOARD_KEY = "leaderboard:objectives";

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectiveMongoRepository objectiveMongoRepository;

    @Autowired
    private GeocodingService geocodingService;

    @Autowired
    public ObjectiveService(ObjectiveRepository objectiveRepository, ReviewRepository reviewRepository, OfferRepository offerRepository, WishlistRepository wishlistRepository) {
        this.objectiveRepository = objectiveRepository;
        this.reviewRepository = reviewRepository;
        this.offerRepository = offerRepository;
        this.wishlistRepository = wishlistRepository;
    }

    private ObjectiveMongo convertToMongo(Objective objective) {
        ObjectiveMongo mongo = new ObjectiveMongo();
        mongo.setId(objective.getId().toString());
        mongo.setName(objective.getName());
        mongo.setDescription(objective.getDescription());
        mongo.setCategory(objective.getCategory());
        mongo.setPrice(objective.getPrice());

        // Geocodare locație text
        GeocodingService.Coordinates coords = geocodingService.geocode(objective.getLocation());
        double lat = Double.parseDouble(coords.getLat());
        double lng = Double.parseDouble(coords.getLon());

        ObjectiveMongo.Location location = new ObjectiveMongo.Location();
        location.setCoordinates(new double[]{lng, lat});
        mongo.setLocation(location);

        return mongo;
    }

    public List<Objective> findObjectives() {
        return objectiveRepository.findAll();
    }

    public List<ObjectiveWithRatingDTO> getObjectivesSortedDescByRating() {
        List<Objective> objectives = objectiveRepository.findAll();
        LocalDate today = LocalDate.now();

        List<ObjectiveWithRatingDTO> objectiveWithRatingDTOs = objectives.stream()
                .map(objective -> {
                    // Calculează media rating-urilor pentru fiecare obiectiv
                    Double avgRating = reviewRepository.findAllByObjective(objective).stream()
                            .mapToInt(review -> review.getRating())
                            .average()
                            .orElse(0.0); // Dacă nu există review, pune 0.0

                    // Verifică dacă obiectivul are vreo ofertă valabilă
                    boolean hasActiveOffer = offerRepository
                            .findAllByObjective(objective)
                            .stream()
                            .anyMatch(offer -> !offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today));

                    return new ObjectiveWithRatingDTO(
                            objective.getId(),
                            objective.getName(),
                            objective.getDescription(),
                            objective.getLocation(),
                            objective.getCategory(),
                            objective.getPrice(),
                            objective.getPhoto(),
                            objective.getAudio(),
                            avgRating,
                            hasActiveOffer
                    );
                })
                .sorted((o1, o2) -> Double.compare(o2.getRating(), o1.getRating())) // Sortare descrescătoare după rating
                .toList();

        return objectiveWithRatingDTOs;
    }

    public ObjectiveDTO createObjective(CreateObjectiveDTO createObjectiveDTO, byte[] photo, byte[] audio) {
        ObjectiveDTO objectiveDTO = new ObjectiveDTO();
        System.out.println("PHOTO length = " + photo.length);
        System.out.println("PHOTO TYPE = " + photo.getClass().getSimpleName());
        System.out.println("AUDIO length = " + audio.length);
        System.out.println("AUDIO TYPE = " + audio.getClass().getSimpleName());

        Optional<Objective> existing = objectiveRepository.findObjectiveByNameAndLocation(createObjectiveDTO.getName(), createObjectiveDTO.getLocation());

        if(existing.isPresent()) {
            objectiveDTO.setMsg("Obiectivul deja există cu acest nume și locație.");
            objectiveDTO.setObjective(null);
            return objectiveDTO;
        }

        Objective newObjective = new Objective();
        newObjective.setName(createObjectiveDTO.getName());
        newObjective.setDescription(createObjectiveDTO.getDescription());
        newObjective.setLocation(createObjectiveDTO.getLocation());
        newObjective.setCategory(createObjectiveDTO.getCategory());
        newObjective.setPrice(createObjectiveDTO.getPrice());
        newObjective.setPhoto(photo);
        newObjective.setAudio(audio);

        objectiveRepository.save(newObjective);

        objectiveMongoRepository.save(convertToMongo(newObjective));
        objectiveDTO.setObjective(newObjective);
        objectiveDTO.setMsg("Obiectivul a fost creat cu succes!");

        return objectiveDTO;
    }

    @Transactional
    public String updateObjective(UUID objectiveId, UpdateObjectiveDTO updateObjectiveDTO, byte[] photo, byte[] audio) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(objectiveId);

        if (objectiveOptional.isEmpty()) {
            return "Obiectivul nu există!";
        }

        Objective objective = objectiveOptional.get();

        // Update doar dacă valorile noi nu sunt nule
        if (updateObjectiveDTO.getName() != null) {
            objective.setName(updateObjectiveDTO.getName());
        }
        if (updateObjectiveDTO.getDescription() != null) {
            objective.setDescription(updateObjectiveDTO.getDescription());
        }
        if (updateObjectiveDTO.getLocation() != null) {
            objective.setLocation(updateObjectiveDTO.getLocation());
        }
        if (updateObjectiveDTO.getCategory() != null) {
            objective.setCategory(updateObjectiveDTO.getCategory());
        }
        if (updateObjectiveDTO.getPrice() != null) {
            objective.setPrice(updateObjectiveDTO.getPrice());
        }
        if (photo != null && photo.length > 0) {
            objective.setPhoto(photo);
        }
        if (audio != null && audio.length > 0) {
            objective.setAudio(audio);
        }

        objectiveRepository.save(objective);

        objectiveMongoRepository.save(convertToMongo(objective));
        return "Obiectivul a fost actualizat cu succes!";
    }

    @Transactional
    public String deleteObjective(UUID objectiveId) {
        Optional<Objective> objectiveOptional = objectiveRepository.findById(objectiveId);

        if (objectiveOptional.isEmpty()) {
            return "Obiectivul nu există!";
        }

        Objective objective = objectiveOptional.get();

        try {
            // Șterg toate review-urile legate de obiectiv
            reviewRepository.deleteAll(reviewRepository.findAllByObjective(objective));

            // Șterg toate ofertele legate de obiectiv
            offerRepository.deleteAll(offerRepository.findAllByObjective(objective));

            // Șterg toate wishlist-urile legate de obiectiv
            wishlistRepository.deleteAll(wishlistRepository.findAllByObjective(objective));

            // Șterg obiectivul propriu-zis
            objectiveRepository.delete(objective);

            objectiveMongoRepository.deleteById(objective.getId().toString());
            return "Obiectivul a fost șters cu succes!";
        } catch (Exception e) {
            // Dacă apare orice eroare, tranzacția va fi rollback-ată automat
            throw new RuntimeException("Eroare la ștergerea obiectivului: " + e.getMessage(), e);
        }
    }

    public List<String> getCategories() {
        List<Objective> objectives = objectiveRepository.findAll();
        return objectives.stream()
                .map(Objective::getCategory)
                .filter(category -> category != null && !category.isEmpty())
                .distinct()
                .collect(Collectors.toList());
    }

    public List<ObjectiveWithRatingDTO> sortObjectives(List<Objective> objectives) {
        LocalDate today = LocalDate.now();

        objectives.sort(Comparator.comparing(Objective::getName, String.CASE_INSENSITIVE_ORDER));
        List<ObjectiveWithRatingDTO> objectiveWithRatingDTOs = objectives.stream()
                .map(objective -> {
                    // Calculează media rating-urilor pentru fiecare obiectiv
                    Double avgRating = reviewRepository.findAllByObjective(objective).stream()
                            .mapToInt(review -> review.getRating())
                            .average()
                            .orElse(0.0); // Dacă nu există review, pune 0.0

                    // Verifică dacă obiectivul are vreo ofertă valabilă
                    boolean hasActiveOffer = offerRepository
                            .findAllByObjective(objective)
                            .stream()
                            .anyMatch(offer -> !offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today));

                    return new ObjectiveWithRatingDTO(
                            objective.getId(),
                            objective.getName(),
                            objective.getDescription(),
                            objective.getLocation(),
                            objective.getCategory(),
                            objective.getPrice(),
                            objective.getPhoto(),
                            objective.getAudio(),
                            avgRating,
                            hasActiveOffer
                    );
                })
                .sorted((o1, o2) -> Double.compare(o2.getRating(), o1.getRating())) // Sortare descrescătoare după rating
                .toList();

        return objectiveWithRatingDTOs;
    }

    public List<ObjectiveWithRatingDTO> searchObjectives(SearchObjectivesDTO searchObjectivesDTO) {
        String name = searchObjectivesDTO.getName();
        String location = searchObjectivesDTO.getLocation();
        String category = searchObjectivesDTO.getCategory();
        // Filtrez dupa nume si locatie
        List<Objective> objectives = objectiveRepository.findByNameContainingIgnoreCaseAndLocationContainingIgnoreCase(name, location);
        // Sortez dupa raiting si nume
        List<ObjectiveWithRatingDTO> objectiveWithRatingDTOS = this.sortObjectives(objectives);
        List<ObjectiveWithRatingDTO> result = new ArrayList<>();
        if(!category.isEmpty()) {
            for (ObjectiveWithRatingDTO objective : objectiveWithRatingDTOS) {
                if (objective.getCategory().equals(category)) {
                    result.add(objective);
                }
            }
        }
        else
        {
            for (ObjectiveWithRatingDTO objective : objectiveWithRatingDTOS) {
                result.add(objective);
            }
        }
        return result;
    }

    public ObjectiveWithRatingAndMessageDTO findObjectiveById(UUID id) {
        ObjectiveWithRatingAndMessageDTO objectiveWithRatingAndMessageDTO = new ObjectiveWithRatingAndMessageDTO();
        Objective objective = objectiveRepository.findObjectiveById(id);
        LocalDate today = LocalDate.now();
        if (objective != null) {
            Double avgRating = reviewRepository.findAllByObjective(objective).stream()
                    .mapToInt(review -> review.getRating())
                    .average()
                    .orElse(0.0); // Dacă nu există review, pune 0.0

            // Verifică dacă obiectivul are vreo ofertă valabilă
            boolean hasActiveOffer = offerRepository
                    .findAllByObjective(objective)
                    .stream()
                    .anyMatch(offer -> !offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today));

            objectiveWithRatingAndMessageDTO.setObjectiveWithRatingDTO(new ObjectiveWithRatingDTO(objective.getId(), objective.getName(), objective.getDescription(), objective.getLocation(), objective.getCategory(), objective.getPrice(), objective.getPhoto(), objective.getAudio(), avgRating, hasActiveOffer));
            objectiveWithRatingAndMessageDTO.setMsg("Obiectivul cu ID-ul căutat a fost găsit");
        }else
        {
            objectiveWithRatingAndMessageDTO.setObjectiveWithRatingDTO(null);
            objectiveWithRatingAndMessageDTO.setMsg("Nu extia obiectiv cu ID-ul căutat!");
        }
        return objectiveWithRatingAndMessageDTO;
    }

    public List<TopObjectiveDTO> getTopObjectives() {
        List<Objective> objectives = objectiveRepository.findAll();
        List<TopObjectiveDTO> topObjectives = new ArrayList<>();
        for (Objective objective : objectives) {
            TopObjectiveDTO dto = new TopObjectiveDTO();
            UUID id = objective.getId();
            dto.setId(id);
            dto.setName(objective.getName());
            List<Review> reviews = reviewRepository.findAllByObjective(objective);
            Double avgRating = reviews.stream()
                    .mapToInt(review -> review.getRating())
                    .average()
                    .orElse(0.0);
            dto.setAvgRating(avgRating);
            dto.setTotalReviews(reviews.size());
            topObjectives.add(dto);
        }
        return topObjectives;
    }

    public void updateLeaderboard() {
        List<TopObjectiveDTO> topObjectives = getTopObjectives();
        ZSetOperations<String, String> zSetOps = redisTemplate.opsForZSet();
        redisTemplate.delete(LEADERBOARD_KEY);

        for (TopObjectiveDTO topObjectiveDTO : topObjectives) {
            UUID objectiveId = topObjectiveDTO.getId();
            double rating = topObjectiveDTO.getAvgRating();
            int reviewCount = topObjectiveDTO.getTotalReviews();
            String objectiveName = topObjectiveDTO.getName();

            double score = rating + (reviewCount * 0.01);
            LeaderboardDTO leaderboardDTO = new LeaderboardDTO(objectiveId, objectiveName, rating, reviewCount, score);
            try {
                String json = objectMapper.writeValueAsString(leaderboardDTO);
                zSetOps.add(LEADERBOARD_KEY, json, score);
            } catch (JsonProcessingException e) {
                throw new RuntimeException("Eroare la serializarea leaderboard entry: " + e.getMessage(), e);
            }
        }
    }

    public void notifyUsersAboutNewOffer(Offer offer, SimpMessagingTemplate messagingTemplate) {
        Objective objective = offer.getObjective();
        List<Wishlist> wishlists = wishlistRepository.findAllByObjective(objective);

        // Notificarea trimisă
        NotificationDTO notificationDTO = new NotificationDTO(
                objective.getName(),
                offer.getDiscount(),
                offer.getStartDate(),
                offer.getEndDate(),
                objective.getId()
        );

        // Trimite către fiecare utilizator care are obiectivul în wishlist
        for (Wishlist wishlist : wishlists) {
            UUID userId = wishlist.getUser().getId();

            // Verifică dacă utilizatorul a dezactivat notificările (ex: adaugi un flag pe Wishlist dacă vrei)
            messagingTemplate.convertAndSend("/topic/notification/" + userId, notificationDTO);
        }
    }

    public List<ObjectiveForTouristWithRatingDTO> getObjectivesForTouristSortedDescByRating(UUID id) {
        List<Objective> objectives = objectiveRepository.findAll();
        LocalDate today = LocalDate.now();

        List<ObjectiveForTouristWithRatingDTO> objectiveForTouristWithRatingDTOs = objectives.stream()
                .map(objective -> {
                    // Calculează media rating-urilor pentru fiecare obiectiv
                    Double avgRating = reviewRepository.findAllByObjective(objective).stream()
                            .mapToInt(review -> review.getRating())
                            .average()
                            .orElse(0.0); // Dacă nu există review, pune 0.0

                    // Verifică dacă obiectivul este la favorite pentru userul cu ID-ul dat
                    boolean isFavorite = wishlistRepository
                            .findAllByObjective(objective)
                            .stream()
                            .anyMatch(wishlist -> wishlist.getUser().getId().equals(id));

                    // Verifică dacă obiectivul are vreo ofertă valabilă
                    boolean hasActiveOffer = offerRepository
                            .findAllByObjective(objective)
                            .stream()
                            .anyMatch(offer -> !offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today));

                    return new ObjectiveForTouristWithRatingDTO(
                            objective.getId(),
                            objective.getName(),
                            objective.getDescription(),
                            objective.getLocation(),
                            objective.getCategory(),
                            objective.getPrice(),
                            objective.getPhoto(),
                            objective.getAudio(),
                            avgRating,
                            isFavorite,
                            hasActiveOffer
                    );
                })
                .sorted((o1, o2) -> Double.compare(o2.getRating(), o1.getRating())) // Sortare descrescătoare după rating
                .toList();

        return objectiveForTouristWithRatingDTOs;
    }

    public List<ObjectiveForTouristWithRatingDTO> getObjectivesForUserSortedDescByRating(UUID id) {
        LocalDate today = LocalDate.now();

        List<Wishlist> userWishlist = wishlistRepository.findAll()
                .stream()
                .filter(wishlist -> wishlist.getUser().getId().equals(id))
                .toList();

        List<ObjectiveForTouristWithRatingDTO> objectiveForTouristWithRatingDTOs = userWishlist.stream()
                .map(Wishlist::getObjective)
                .map(objective -> {
                    // Calculează media rating-urilor pentru fiecare obiectiv
                    Double avgRating = reviewRepository.findAllByObjective(objective).stream()
                            .mapToInt(review -> review.getRating())
                            .average()
                            .orElse(0.0); // Dacă nu există review, pune 0.0


                    // Verifică dacă obiectivul are vreo ofertă valabilă
                    boolean hasActiveOffer = offerRepository
                            .findAllByObjective(objective)
                            .stream()
                            .anyMatch(offer -> !offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today));

                    return new ObjectiveForTouristWithRatingDTO(
                            objective.getId(),
                            objective.getName(),
                            objective.getDescription(),
                            objective.getLocation(),
                            objective.getCategory(),
                            objective.getPrice(),
                            objective.getPhoto(),
                            objective.getAudio(),
                            avgRating,
                            true,
                            hasActiveOffer
                    );
                })
                .sorted((o1, o2) -> Double.compare(o2.getRating(), o1.getRating())) // Sortare descrescătoare după rating
                .toList();

        return objectiveForTouristWithRatingDTOs;
    }

    public List<ObjectiveForTouristWithRatingDTO> getClosestAttractionsByLocation(String location, UUID userId) {
        List<ObjectiveForTouristWithRatingDTO> result = new ArrayList<>();
        try {
            GeocodingService.Coordinates coords = geocodingService.geocode(location);
            double lat = Double.parseDouble(coords.getLat());
            double lng = Double.parseDouble(coords.getLon());

            Point userLocation = new Point(lng, lat);
            Distance distance = new Distance(100, Metrics.KILOMETERS);

            List<ObjectiveMongo> nearbyMongo = objectiveMongoRepository.findByLocationNear(userLocation, distance);

            for (ObjectiveMongo mongo : nearbyMongo) {
                Optional<Objective> optionalObjective = objectiveRepository.findById(UUID.fromString(mongo.getId()));
                if (optionalObjective.isPresent()) {
                    Objective objective = optionalObjective.get();

                    double rating = reviewRepository.findAllByObjective(objective).stream()
                            .mapToInt(Review::getRating)
                            .average()
                            .orElse(0.0);

                    boolean isFavorite = wishlistRepository.findAllByObjective(objective).stream()
                            .anyMatch(w -> w.getUser().getId().equals(userId));

                    boolean hasOffer = offerRepository.findAllByObjective(objective).stream()
                            .anyMatch(offer -> {
                                LocalDate today = LocalDate.now();
                                return !offer.getStartDate().isAfter(today) && !offer.getEndDate().isBefore(today);
                            });

                    result.add(new ObjectiveForTouristWithRatingDTO(
                            objective.getId(),
                            objective.getName(),
                            objective.getDescription(),
                            objective.getLocation(),
                            objective.getCategory(),
                            objective.getPrice(),
                            objective.getPhoto(),
                            objective.getAudio(),
                            rating,
                            isFavorite,
                            hasOffer
                    ));
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return result;
    }

}
