package com.autocoupon.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DistributionRuleRequest {
    @NotBlank
    private String name;
    private String description;
    @NotBlank
    private String triggerEvent;
    private String audienceCondition;
    @NotNull
    private Long couponTypeId;
    private Integer priority;
    private Integer maxIssuances;
}
