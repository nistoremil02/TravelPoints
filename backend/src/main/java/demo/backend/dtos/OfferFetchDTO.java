package demo.backend.dtos;

import demo.backend.entities.Objective;
import demo.backend.entities.Offer;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class OfferFetchDTO {
    private UUID id;
    private Double discount;
    private LocalDate startDate;
    private LocalDate endDate;
    private Objective objective;
    private Double newPrice;

    @Override
    public String toString() {
        return "OfferFetchDTO{" +
                "id=" + id +
                ", discount=" + discount +
                ", startDate=" + startDate +
                ", endDate=" + endDate +
                ", objective=" + objective +
                ", newPrice=" + newPrice +
                '}';
    }
}
