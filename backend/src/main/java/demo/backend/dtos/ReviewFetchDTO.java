package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ReviewFetchDTO {
    private String comment;
    private Integer rating;
    private String username;

    @Override
    public String toString() {
        return "ReviewFetchDTO{" +
                "comment='" + comment + '\'' +
                ", rating=" + rating +
                ", username='" + username + '\'' +
                '}';
    }
}
