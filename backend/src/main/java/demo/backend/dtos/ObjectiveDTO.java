package demo.backend.dtos;

import demo.backend.entities.Objective;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ObjectiveDTO {
    private Objective objective;
    private String msg;

    @Override
    public String toString() {
        return "ObjectiveDTO{" +
                "objective=" + objective +
                ", msg='" + msg + '\'' +
                '}';
    }
}
