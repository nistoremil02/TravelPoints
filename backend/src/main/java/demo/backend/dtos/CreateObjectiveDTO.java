package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateObjectiveDTO {
    private String name;
    private String description;
    private String location;
    private String category;
    private Double price;

    @Override
    public String toString() {
        return "CreateObjectiveDTO{" +
                "name=" + name +
                ", description='" + description + '\'' +
                ", location='" + location + '\'' +
                ", category='" + category + '\'' +
                ", price='" + price + '\'' +
                '}';
    }
}
