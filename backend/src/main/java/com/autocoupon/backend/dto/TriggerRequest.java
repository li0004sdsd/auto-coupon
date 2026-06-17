package com.autocoupon.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class TriggerRequest {
    @NotNull
    private Long userId;
    @NotBlank
    private String event;
    private BigDecimal orderAmount;
}
