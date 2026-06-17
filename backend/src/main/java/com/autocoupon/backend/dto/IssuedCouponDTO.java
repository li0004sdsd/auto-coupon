package com.autocoupon.backend.dto;

import com.autocoupon.backend.entity.IssuedCoupon.CouponStatus;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IssuedCouponDTO {
    private Long id;
    private Long userId;
    private String username;
    private Long couponTypeId;
    private String couponTypeName;
    private Long ruleId;
    private String code;
    private CouponStatus status;
    private LocalDateTime issuedAt;
    private LocalDateTime expiresAt;
    private LocalDateTime usedAt;
    private BigDecimal orderAmount;
    private BigDecimal discountAmount;
}
