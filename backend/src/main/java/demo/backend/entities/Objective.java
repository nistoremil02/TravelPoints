package demo.backend.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "objective")
public class Objective {
    @Id
    @GeneratedValue(generator = "UUID")
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description", nullable = false, length = 1024)
    private String description;

    @Column(name = "location", nullable = false)
    private String location;

    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "price", nullable = false)
    private Double price;

    @Override
    public String toString() {
        return "Objective{" +
                "id=" + id +
                ", name=" + name +
                ", description='" + description + '\'' +
                ", location='" + location + '\'' +
                ", category='" + category + '\'' +
                ", price='" + price + '\'' +
                '}';
    }

    @Column(name = "photo", columnDefinition = "bytea")
    private byte[] photo;

    @Column(name = "audio", columnDefinition = "bytea")
    private byte[] audio;

    @JsonIgnore
    @OneToMany(mappedBy = "objective", cascade = CascadeType.ALL)
    private List<Offer> offers;

    @JsonIgnore
    @OneToMany(mappedBy = "objective", cascade = CascadeType.ALL)
    private List<Review> reviews;

    @JsonIgnore
    @OneToMany(mappedBy = "objective", cascade = CascadeType.ALL)
    private List<Wishlist> wishlists;
}
