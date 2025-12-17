package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ObjectiveStatsDTO {
    private UUID objectiveId;
    private String objectiveName;
    private long visits;

    @Override
    public String toString() {
        return "ObjectiveStatsDTO{" +
                "objectiveId=" + objectiveId +
                ", objectiveName='" + objectiveName + '\'' +
                ", visits=" + visits +
                '}';
    }
}
