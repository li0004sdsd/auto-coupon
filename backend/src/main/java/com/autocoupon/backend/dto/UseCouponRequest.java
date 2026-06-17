package com.autocoupon.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class UseCouponRequest {
    @NotBlank
    private String code;
    private BigDecimal orderAmount;
}
