package demo.backend.services;

import demo.backend.configurations.EmailSender;
import demo.backend.dtos.*;
import demo.backend.entities.Person;
import demo.backend.repositories.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PersonService {
    private final PersonRepository personRepository;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;
    private final EmailSender emailSender;

    @Autowired
    public PersonService(PersonRepository personRepository, AuthenticationManager authenticationManager, PasswordEncoder passwordEncoder, EmailSender emailSender) {
        this.personRepository = personRepository;
        this.authenticationManager = authenticationManager;
        this.passwordEncoder = passwordEncoder;
        this.emailSender = emailSender;
    }

    public PersonDTO createAdmin(AdminDTO createAdminDTO) {
        PersonDTO personDTO = new PersonDTO();
        Person newPerson = new Person(
                createAdminDTO.getName(),
                createAdminDTO.getEmail(),
                passwordEncoder.encode(createAdminDTO.getPassword()),
                createAdminDTO.getRole()
        );
        personRepository.save(newPerson);
        personDTO.setPerson(newPerson);
        personDTO.setMsg("Administratorul a fost creat cu success!");
        return personDTO;
    }

    public PersonDTO registerPerson(SignUpDTO signUpDTO) {
        PersonDTO personDTO = new PersonDTO();

        // Verifică dacă emailul este valid ca format
        if (!signUpDTO.getEmail().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            personDTO.setPerson(null);
            personDTO.setMsg("Formatul email-ului nu este corect!");
            return personDTO;
        }

        // Verifică dacă există deja un cont cu acest email
        Optional<Person> existingPerson = personRepository.findPersonByEmail(signUpDTO.getEmail());
        if (existingPerson.isPresent()) {
            personDTO.setPerson(null);
            personDTO.setMsg("Există un cont care folosește acest email!");
            return personDTO;
        }

        // Verifică dacă parolele coincid
        if (!signUpDTO.getPassword().equals(signUpDTO.getConfirmPassword())) {
            personDTO.setPerson(null);
            personDTO.setMsg("Parola și confirmarea parolei nu coincid!");
            return personDTO;
        }

        // Verifică regulile de complexitate a parolei (min 8 caractere, 1 majusculă, 1 cifră)
        if (!signUpDTO.getPassword().matches("^(?=.*[A-Z])(?=.*\\d).{8,}$")) {
            personDTO.setPerson(null);
            personDTO.setMsg("Parola trebuie să aibă cel puțin 8 caractere, o literă mare și un număr.");
            return personDTO;
        }

        // Creează noua persoană și salveaz-o
        Person newPerson = new Person(
                signUpDTO.getName(),
                signUpDTO.getEmail(),
                passwordEncoder.encode(signUpDTO.getPassword()),
                "turist"
        );
        personRepository.save(newPerson);

        personDTO.setPerson(newPerson);
        personDTO.setMsg("Contul a fost creat cu succes!");

        return personDTO;
    }

    public PersonDTO login(SignInDTO signInDTO) {
        PersonDTO personDTO = new PersonDTO();

        if(signInDTO.getEmail().isEmpty() || signInDTO.getPassword().isEmpty()) {
            personDTO.setPerson(null);
            personDTO.setMsg("Email și parola nu pot fi goale!");
            return personDTO;
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(signInDTO.getEmail(), signInDTO.getPassword())
            );
        } catch (Exception e) {
            personDTO.setPerson(null);
            personDTO.setMsg("Email sau parolă incorecte!");
            return personDTO;
        }

        Optional<Person> existingPerson = personRepository.findPersonByEmail(signInDTO.getEmail());
        if (existingPerson.isEmpty()) {
            personDTO.setPerson(null);
            personDTO.setMsg("Nu există un cont cu acest email!");
        } else {
            Person person = existingPerson.get();
            personDTO.setPerson(person);
            personDTO.setMsg("Contul a fost conectat cu succes!");
        }

        return personDTO;
    }

    public List<Person> findPersons() {
        return personRepository.findAll();
    }

    public PersonDTO findPersonById(UUID id) {
        PersonDTO personDTO = new PersonDTO();
        Optional<Person> person = personRepository.findPersonById(id);
        if (person.isPresent()) {
            personDTO.setPerson(person.get());
            personDTO.setMsg("Contul cu ID-ul căutat a fost găsit");
        } else {
            personDTO.setPerson(null);
            personDTO.setMsg("Nu extia cont cu ID-ul căutat!");
        }
        return personDTO;
    }

    public String resetPassword(ResetPasswordDTO dto) {
        Optional<Person> personOpt = personRepository.findAll().stream()
                .filter(p -> dto.getToken().equals(p.getResetToken()))
                .findFirst();

        if (personOpt.isEmpty()) {
            return "Acest link de resetare a parolei a expirat!";
        }

        Person person = personOpt.get();

        if (person.getTokenExpiration() == null || person.getTokenExpiration().isBefore(Instant.now())) {
            return "Acest link de resetare a parolei a expirat!";
        }

        if (!dto.getNewPassword().equals(dto.getConfirmPassword())) {
            return "Parola și confirmarea nu coincid!";
        }

        if (!dto.getNewPassword().matches("^(?=.*[A-Z])(?=.*\\d).{8,}$")) {
            return "Parola trebuie să aibă cel puțin 8 caractere, o literă mare și un număr.";
        }

        person.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        person.setResetToken(null); // invalidăm tokenul
        person.setTokenExpiration(null);
        personRepository.save(person);

        return "Parola a fost resetată cu succes!";
    }


    public void sendPasswordResetEmail(String to, String resetLink) {
        String subject = "Resetare parolă";
        String message = "Accesează link-ul pentru a reseta parola:\n\n" + resetLink + "\n\nLink-ul este valabil 1 oră.";

        // Trimitere efectivă e-mail
        emailSender.sendEmail(to, subject, message);
    }

    public String checkEmail(String email) {
        Optional<Person> existingPerson = personRepository.findPersonByEmail(email);

        if (!email.matches("^[A-Za-z0-9][A-Za-z0-9+_.-]*@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            return "Formatul email-ului nu este valid!";
        }

        if (existingPerson.isEmpty()) {
            return "Nu există un cont cu acest email!";
        }

        Person person = existingPerson.get();
        String token = UUID.randomUUID().toString();
        person.setResetToken(token);
        person.setTokenExpiration(Instant.now().plus(Duration.ofHours(1))); // token valid 1h
        personRepository.save(person);

        String resetLink = "http://localhost:3000/setNewPassword?token=" + token;
        this.sendPasswordResetEmail(person.getEmail(), resetLink);

        return "Emailul este valid!";
    }

    public String sendContactEmailUser(ContactEmailUserDTO contactEmail) {
        String email = contactEmail.getEmail();
        String subject = contactEmail.getSubject();
        String message = contactEmail.getMessage();

        // Verificare câmpuri goale
        if (subject == null || subject.trim().isEmpty() ||
                message == null || message.trim().isEmpty()) {
            return "Toate câmpurile (subiect, mesaj) sunt obligatorii.";
        }
        Person person = personRepository.findPersonByEmail(email).orElse(null);
        String finalMessage;
        if(person != null) {
            finalMessage = message + "\n\nEmailul a fost trimis de " + email;
        }
        else
        {
            finalMessage = message + "\n\nEmailul a fost trimis de " + "unknown";
        }
        String to = "nistoremil11@gmail.com";

        // Trimitere efectivă e-mail
        emailSender.sendEmail(to, subject, finalMessage);
        return "Emailul a fost trimis cu succes!";
    }
}
