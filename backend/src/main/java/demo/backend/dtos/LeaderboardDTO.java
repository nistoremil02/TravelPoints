package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class LeaderboardDTO {
    private UUID objectiveId;
    private String objectiveName;
    private double rating;
    private int reviewCount;
    private double score;

    @Override
    public String toString() {
        return "LeaderboardDTO{" +
                "objectiveId='" + objectiveId + '\'' +
                ", score=" + score +
                '}';
    }
}