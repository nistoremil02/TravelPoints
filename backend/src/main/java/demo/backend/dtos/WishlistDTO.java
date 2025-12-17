package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class WishlistDTO {
    private UUID id_user;
    private UUID id_objective;

    @Override
    public String toString() {
        return "CreateWishlistDTO{" +
                "id_user=" + id_user +
                ", id_objective=" + id_objective +
                '}';
    }
}