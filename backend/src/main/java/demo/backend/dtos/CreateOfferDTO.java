package demo.backend.dtos;

import demo.backend.entities.Objective;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateOfferDTO {
    private Double discount;
    private LocalDate startDate;
    private LocalDate endDate;
    private UUID id_objective;

    @Override
    public String toString() {
        return "CreateOfferDTO{" +
                "discount=" + discount +
                ", startDate=" + startDate +
                ", endDate=" + endDate +
                ", id_objective=" + id_objective +
                '}';
    }
}
