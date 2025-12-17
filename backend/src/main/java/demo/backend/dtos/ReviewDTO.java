package demo.backend.dtos;

import demo.backend.entities.Review;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ReviewDTO {
    private Review review;
    private String msg;

    @Override
    public String toString() {
        return "ReviewDTO{" +
                "review=" + review +
                ", msg='" + msg + '\'' +
                '}';
    }
}