package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CreateReviewDTO {
    private String comment;
    private Integer rating;
    private UUID id_user;
    private UUID id_objective;

    @Override
    public String toString() {
        return "CreateReviewDTO{" +
                "comment='" + comment + '\'' +
                ", rating=" + rating +
                ", id_user=" + id_user +
                ", id_objective=" + id_objective +
                '}';
    }
}
