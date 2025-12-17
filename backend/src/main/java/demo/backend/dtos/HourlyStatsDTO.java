package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class HourlyStatsDTO {
    private int hour;
    private long visits;

    @Override
    public String toString() {
        return "StatisticsDTO{" +
                "hour=" + hour +
                ", visits=" + visits +
                '}';
    }
}
