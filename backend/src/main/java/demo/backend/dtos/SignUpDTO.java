package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class SignUpDTO {
    private String name;
    private String email;
    private String password;
    private String confirmPassword;

    @Override
    public String toString() {
        return "SignUpDTO{" +
                "name=" + name +
                ", email='" + email + '\'' +
                ", password='" + password + '\'' +
                ", confirmPassword=" + confirmPassword +
                '}';
    }
}
