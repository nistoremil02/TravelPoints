package demo.backend;

import demo.backend.dtos.AdminDTO;
import demo.backend.services.PersonService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}


	@Bean
	public CommandLineRunner createDefaultAdmin(PersonService personService) {
		return args -> {
			AdminDTO adminDTO = new AdminDTO();
			adminDTO.setName("admin");
			adminDTO.setEmail("admin@gmail.com");
			adminDTO.setPassword("admin");
			adminDTO.setRole("administrator");

			if (personService.findPersons().isEmpty()) {
				personService.createAdmin(adminDTO);
			}
		};
	}
}
