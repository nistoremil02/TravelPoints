package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class NotificationDTO {
    private String objectiveName;
    private Double discount;
    private LocalDate startDate;
    private LocalDate endDate;
    private UUID objectiveId;
}
