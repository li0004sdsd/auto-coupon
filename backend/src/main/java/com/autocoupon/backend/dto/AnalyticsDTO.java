package com.autocoupon.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDTO {
    private Long totalIssued;
    private Long totalUsed;
    private double redemptionRate;
    private BigDecimal totalRevenueSaved;
    private List<RuleAnalyticsDTO> ruleAnalytics;
}
