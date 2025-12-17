package demo.backend.dtos;

import demo.backend.entities.Objective;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ObjectiveWithRatingAndMessageDTO {
    private ObjectiveWithRatingDTO objectiveWithRatingDTO;
    private String msg;

    @Override
    public String toString() {
        return "ObjectiveWithRatingAndMessageDTO{" +
                "objectiveWithRatingDTO=" + objectiveWithRatingDTO +
                ", msg='" + msg + '\'' +
                '}';
    }
}
