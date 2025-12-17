package demo.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MonthlyStatsDTO {
    private int month;
    private long visits;

    @Override
    public String toString() {
        return "MonthlyStatsDTO{" +
                "month=" + month +
                ", visits=" + visits +
                '}';
    }
}