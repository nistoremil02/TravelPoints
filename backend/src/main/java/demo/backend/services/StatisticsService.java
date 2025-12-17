package demo.backend.services;

import demo.backend.dtos.*;
import demo.backend.entities.Review;
import demo.backend.repositories.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class StatisticsService {
    private final ReviewRepository reviewRepository;

    @Autowired
    public StatisticsService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public List<HourlyStatsDTO> getDailyStats(LocalDate date) {
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.plusDays(1).atStartOfDay();
        List<Review> reviews = reviewRepository.findByDateTimeGreaterThanEqualAndDateTimeLessThan(start, end);

        Map<Integer, Long> countByHour = reviews.stream()
                .collect(Collectors.groupingBy(
                        r -> r.getDateTime().getHour(),
                        Collectors.counting()
                ));

        List<HourlyStatsDTO> stats = new ArrayList<>();
        for (int hour = 0; hour < 24; hour++) {
            stats.add(new HourlyStatsDTO(hour, countByHour.getOrDefault(hour, 0L)));
        }

        return stats;
    }

    public List<MonthlyStatsDTO> getMonthlyStats(int year) {
        List<MonthlyStatsDTO> stats = new ArrayList<>();

        for (int month = 1; month <= 12; month++) {
            LocalDateTime start = LocalDate.of(year, month, 1).atStartOfDay();
            LocalDateTime end = LocalDate.of(year, month, start.toLocalDate().lengthOfMonth()).atTime(LocalTime.MAX);

            List<Review> reviews = reviewRepository.findByDateTimeGreaterThanEqualAndDateTimeLessThan(start, end);

            long visits = reviews.size();
            stats.add(new MonthlyStatsDTO(month, visits));
        }

        return stats;
    }

    public List<ObjectiveStatsDTO> getAttractionVisitStats(LocalDate startDate, LocalDate endDate) {
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.plusDays(1).atStartOfDay();

        List<Review> reviews = reviewRepository.findByDateTimeGreaterThanEqualAndDateTimeLessThan(start, end);

        return reviews.stream()
                .collect(Collectors.groupingBy(
                        r -> r.getObjective().getId(),
                        Collectors.collectingAndThen(
                                Collectors.toList(),
                                list -> {
                                    Review first = list.get(0);
                                    return new ObjectiveStatsDTO(
                                            first.getObjective().getId(),
                                            first.getObjective().getName(),
                                            list.size()
                                    );
                                }
                        )
                ))
                .values()
                .stream()
                .sorted((a, b) -> Long.compare(b.getVisits(), a.getVisits()))
                .collect(Collectors.toList());
    }
}
