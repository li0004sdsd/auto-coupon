package com.autocoupon.backend.dto;

import com.autocoupon.backend.entity.CouponType.DiscountType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CouponTypeRequest {
    @NotBlank
    private String name;
    private String description;
    @NotNull
    private DiscountType discountType;
    @NotNull
    private BigDecimal discountValue;
    private BigDecimal minOrderAmount;
    @NotNull
    private Integer validityDays;
    @NotNull
    private Integer maxUses;
}
