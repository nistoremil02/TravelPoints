package demo.backend.dtos;

import lombok.Data;

@Data
public class SignInDTO {
    private String email;
    private String password;

    @Override
    public String toString() {
        return "SignInDTO{" +
                "email='" + email + '\'' +
                ", password='" + password + '\'' +
                '}';
    }
}
