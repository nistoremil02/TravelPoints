package demo.backend.controllers;

import demo.backend.dtos.WishlistDTO;
import demo.backend.services.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin("*")
@RequestMapping(value = "/wishlist")
public class WishlistController {
    public final WishlistService wishlistService;

    @Autowired
    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @PostMapping("/addToWishlist")
    public ResponseEntity<String> addToWishlist(@RequestBody WishlistDTO wishlistDTO) {

        String response = wishlistService.createWishlist(wishlistDTO);
        if (response.equals("Obiectivul turistic a fost adăugat la favorite!")) {
            return new ResponseEntity<>(response, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/removeFromWishlist")
    public ResponseEntity<String> removeFromWishlist(@RequestBody WishlistDTO wishlistDTO) {

        String response = wishlistService.deleteWishlist(wishlistDTO);
        if (response.equals("Obiectivul turistic a fost scos de la favorite!")) {
            return new ResponseEntity<>(response, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }
}