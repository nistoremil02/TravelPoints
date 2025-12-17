package demo.backend.dtos;

import demo.backend.entities.Objective;
import demo.backend.entities.Offer;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UpdateOfferDTO {
    private Offer offer;
    private Double discount;

    @Override
    public String toString() {
        return "UpdateOfferDTO{" +
                "offer=" + offer +
                ", discount=" + discount +
                '}';
    }
}
