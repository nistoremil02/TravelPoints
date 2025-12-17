package demo.backend.services;

import lombok.Data;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class GeocodingService {

    private final WebClient webClient = WebClient.builder()
            .baseUrl("https://nominatim.openstreetmap.org")
            .defaultHeader("User-Agent", "TravelPointsApp/1.0 (email@example.com)")
            .build();

    public Coordinates geocode(String address) {
        Mono<Coordinates[]> response = webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search")
                        .queryParam("q", address)
                        .queryParam("format", "json")
                        .queryParam("limit", "1")
                        .build())
                .retrieve()
                .bodyToMono(Coordinates[].class);

        Coordinates[] result = response.block();

        if (result != null && result.length > 0) {
            return result[0];
        } else {
            throw new RuntimeException("Locația nu a putut fi geocodată: " + address);
        }
    }

    @Data
    public static class Coordinates {
        private String lat;
        private String lon;
    }
}
