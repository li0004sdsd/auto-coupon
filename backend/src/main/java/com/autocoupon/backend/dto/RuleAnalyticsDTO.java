package com.autocoupon.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RuleAnalyticsDTO {
    private Long ruleId;
    private String ruleName;
    private Long issuedCount;
    private Long usedCount;
    private double redemptionRate;
    private BigDecimal revenueSaved;
}
