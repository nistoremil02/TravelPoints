package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class TopObjectiveDTO {
    private UUID id;
    private String name;
    private double avgRating;
    private int totalReviews;

    @Override
    public String toString() {
        return "TopObjectiveDTO{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", avgRating=" + avgRating +
                ", totalReviews=" + totalReviews +
                '}';
    }
}
