package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Arrays;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ObjectiveWithRatingDTO {
    private UUID id;
    private String name;
    private String description;
    private String location;
    private String category;
    private Double price;
    private byte[] photo;
    private byte[] audio;
    private Double rating;
    private Boolean hasOffer;

    @Override
    public String toString() {
        return "ObjectiveWithRatingDTO{" +
                "id=" + id +
                ", name=" + name +
                ", description='" + description + '\'' +
                ", location='" + location + '\'' +
                ", category='" + category + '\'' +
                ", price='" + price + '\'' +
                ", rating=" + rating +
                ", hasOffer=" + hasOffer +
                '}';
    }
}