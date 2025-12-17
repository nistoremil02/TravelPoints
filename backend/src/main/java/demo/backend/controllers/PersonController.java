package demo.backend.controllers;

import demo.backend.dtos.*;
import demo.backend.entities.Person;
import demo.backend.services.PersonService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@CrossOrigin("*")
@RequestMapping(value = "/user")
public class PersonController {
    private final PersonService personService;

    @Autowired
    public PersonController(PersonService personService) {
        this.personService = personService;
    }

    @GetMapping("/getPersons")
    public ResponseEntity<List<Person>> getPersons(){
        List<Person> persons = personService.findPersons();
        return new ResponseEntity<>(persons, HttpStatus.OK);
    }

    @GetMapping("/getPerson/{personId}")
    public ResponseEntity<PersonDTO> getPersonById(@PathVariable UUID personId){
        PersonDTO personDTO = personService.findPersonById(personId);
        if ("Contul cautat a fost gasit!".equals(personDTO.getMsg())) {
            return new ResponseEntity<>(personDTO, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(personDTO, HttpStatus.NOT_FOUND);
        }
    }
}
