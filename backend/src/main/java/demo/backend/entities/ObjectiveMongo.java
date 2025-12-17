package demo.backend.entities;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "Objective")
public class ObjectiveMongo {

    @Id
    private String id;

    @Field("name")
    private String name;

    @Field("description")
    private String description;

    @Field("category")
    private String category;

    @Field("price")
    private Double price;

    @Field("location")
    private Location location;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Location {
        private String type = "Point";
        private double[] coordinates; // [longitude, latitude]
    }
}
