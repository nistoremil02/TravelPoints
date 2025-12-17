package demo.backend.controllers;

import demo.backend.dtos.*;
import demo.backend.services.StatisticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/statistics")
@CrossOrigin("*")
public class StatisticsController {
    private final StatisticsService statisticsService;

    @Autowired
    public StatisticsController(StatisticsService statisticsService) {
        this.statisticsService = statisticsService;
    }

    @GetMapping("/daily")
    public ResponseEntity<List<HourlyStatsDTO>> getDailyStats(
            @RequestParam("start") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate) {
        return ResponseEntity.ok(statisticsService.getDailyStats(startDate));
    }

    @GetMapping("/annual")
    public ResponseEntity<List<MonthlyStatsDTO>> getMonthlyStats(
            @RequestParam("start") int year) {
        return ResponseEntity.ok(statisticsService.getMonthlyStats(year));
    }

    @GetMapping("/attractions")
    public ResponseEntity<List<ObjectiveStatsDTO>> getAttractionStats(
            @RequestParam("startDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam("endDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(statisticsService.getAttractionVisitStats(start, end));
    }
}
