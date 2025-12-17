package demo.backend.dtos;

import demo.backend.entities.Person;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class PersonDTO {
    private Person person;
    private String msg;
    private String token;
    private long expiresIn;

    @Override
    public String toString() {
        return "PersonDTO{" +
                "person=" + person +
                ", msg='" + msg + '\'' +
                ", token='" + token + '\'' +
                ", expiresIn=" + expiresIn +
                '}';
    }
}
