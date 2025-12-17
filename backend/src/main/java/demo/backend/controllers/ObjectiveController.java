package demo.backend.controllers;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import demo.backend.dtos.*;
import demo.backend.entities.ObjectiveMongo;
import demo.backend.repositories.ObjectiveMongoRepository;
import demo.backend.services.GeocodingService;
import demo.backend.services.ObjectiveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@RestController
@CrossOrigin("*")
@RequestMapping(value = "/objective")
public class ObjectiveController {
    private final ObjectiveService objectiveService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SimpMessagingTemplate messagingTemplate; // Obiect care trimite mesaje către clienții conectați prin WebSocket.

    @Autowired
    private RedisTemplate<String, String> redisTemplate; // Avem din nou acces la Redis pentru a citi leaderboard-ul.

    @Autowired
    private GeocodingService geocodingService;

    @Autowired
    private ObjectiveMongoRepository objectiveMongoRepository;

    @Autowired
    public ObjectiveController(ObjectiveService objectiveService) {
        this.objectiveService = objectiveService;
    }

    @GetMapping("/getObjectives")
    public ResponseEntity<List<ObjectiveWithRatingDTO>> getObjective(){
        List<ObjectiveWithRatingDTO> objectiveWithRatingDTOs = objectiveService.getObjectivesSortedDescByRating();
        return new ResponseEntity<>(objectiveWithRatingDTOs, HttpStatus.OK);
    }

    @PostMapping("/create-objective")
    public ResponseEntity<String> createObjective(
            @RequestPart("info") CreateObjectiveDTO createObjectiveDTO,
            @RequestPart("photo") MultipartFile photoFile,
            @RequestPart("audio") MultipartFile audioFile
    ) {
        try {
            byte[] photoBytes = photoFile.getBytes();
            byte[] audioBytes = audioFile.getBytes();

            ObjectiveDTO objectiveDTO = objectiveService.createObjective(createObjectiveDTO, photoBytes, audioBytes);
            System.out.println(objectiveDTO);

            if(objectiveDTO.getMsg().equals("Obiectivul a fost creat cu succes!")){
                return new ResponseEntity<>(objectiveDTO.getMsg(), HttpStatus.CREATED);
            }
            else{
                return new ResponseEntity<>(objectiveDTO.getMsg(), HttpStatus.BAD_REQUEST);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Eroare la salvarea obiectivului: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/update-objective/{id}")
    public ResponseEntity<String> updateObjective(
            @PathVariable UUID id,
            @RequestPart("info") UpdateObjectiveDTO updateObjectiveDTO,
            @RequestPart("photo") MultipartFile photoFile,
            @RequestPart("audio") MultipartFile audioFile
    ) {
        try {
            byte[] photoBytes = photoFile.getBytes();
            byte[] audioBytes = audioFile.getBytes();

            String msg = objectiveService.updateObjective(id, updateObjectiveDTO, photoBytes, audioBytes);

            if ("Obiectivul a fost actualizat cu succes!".equals(msg)) {
                return new ResponseEntity<>(msg, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(msg, HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Eroare la actualizarea obiectivului: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @DeleteMapping("/delete-objective/{id}")
    public ResponseEntity<String> deleteObjective(@PathVariable UUID id) {
        String msg = objectiveService.deleteObjective(id);

        if ("Obiectivul a fost șters cu succes!".equals(msg)) {
            return new ResponseEntity<>(msg, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(msg, HttpStatus.NOT_FOUND);
        }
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

    @SendTo("/topic/leaderboard")
    public void sendLeaderboard() {
        objectiveService.updateLeaderboard();
        ZSetOperations<String, String> zSetOps = redisTemplate.opsForZSet();
        Set<ZSetOperations.TypedTuple<String>> topObjectives = zSetOps.reverseRangeWithScores("leaderboard:objectives", 0, 9);
        List<LeaderboardDTO> leaderboard = new ArrayList<>();

        if (topObjectives != null) {
            for (ZSetOperations.TypedTuple<String> entry : topObjectives) {
                try {
                    LeaderboardDTO dto = objectMapper.readValue(entry.getValue(), LeaderboardDTO.class);
                    dto.setScore(entry.getScore());
                    leaderboard.add(dto);
                } catch (JsonProcessingException e) {
                    throw new RuntimeException("Eroare la deserializarea leaderboard entry: " + e.getMessage(), e);
                }
            }
        }
        messagingTemplate.convertAndSend("/topic/leaderboard", leaderboard);
    }

    @Scheduled(fixedRate = 5000)
    public void broadcastLeaderboard() {
        sendLeaderboard();
    }

    @PostMapping("/notify-tourists")
    public ResponseEntity<String> notifyTourists(@RequestBody String message) {
        messagingTemplate.convertAndSend("/topic/notification", message);
        return new ResponseEntity<>("Notificarea a fost trimisă!", HttpStatus.OK);
    }

    @GetMapping("/getObjectives/tourist/{id}")
    public ResponseEntity<List<ObjectiveForTouristWithRatingDTO>> getObjectivesForTourist(@PathVariable UUID id){
        List<ObjectiveForTouristWithRatingDTO> objectiveForTouristWithRatingDTOs = objectiveService.getObjectivesForTouristSortedDescByRating(id);
        return new ResponseEntity<>(objectiveForTouristWithRatingDTOs, HttpStatus.OK);
    }

    @GetMapping("/getObjectivesForUser/{id}")
    public ResponseEntity<List<ObjectiveForTouristWithRatingDTO>> getObjectivesForUser(@PathVariable UUID id){
        List<ObjectiveForTouristWithRatingDTO> objectiveForTouristWithRatingDTOs = objectiveService.getObjectivesForUserSortedDescByRating(id);
        return new ResponseEntity<>(objectiveForTouristWithRatingDTOs, HttpStatus.OK);
    }

    @GetMapping("/closestAttractions")
    public ResponseEntity<List<ObjectiveForTouristWithRatingDTO>> getClosestAttractions(
            @RequestParam String location,
            @RequestParam UUID userId) {

        List<ObjectiveForTouristWithRatingDTO> result = objectiveService.getClosestAttractionsByLocation(location, userId);
        return ResponseEntity.ok(result);
    }
}
