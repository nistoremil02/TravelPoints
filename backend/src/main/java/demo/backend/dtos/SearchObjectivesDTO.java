package demo.backend.dtos;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class SearchObjectivesDTO {
    private String name;
    private String location;
    private String category;

    @Override
    public String toString() {
        return "SearchObjectivesDTO{" +
                "name='" + name + '\'' +
                ", location='" + location + '\'' +
                ", category='" + category + '\'' +
                '}';
    }
}
