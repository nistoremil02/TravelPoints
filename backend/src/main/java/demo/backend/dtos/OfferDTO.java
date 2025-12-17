package demo.backend.dtos;

import demo.backend.entities.Offer;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class OfferDTO {
    private Offer offer;
    private String msg;

    @Override
    public String toString() {
        return "OfferDTO{" +
                "offer=" + offer +
                ", msg='" + msg + '\'' +
                '}';
    }
}
