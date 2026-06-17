package com.autocoupon.backend.controller;

import com.autocoupon.backend.dto.IssuedCouponDTO;
import com.autocoupon.backend.dto.TriggerRequest;
import com.autocoupon.backend.dto.UseCouponRequest;
import com.autocoupon.backend.entity.IssuedCoupon;
import com.autocoupon.backend.repository.IssuedCouponRepository;
import com.autocoupon.backend.service.CouponDistributionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponDistributionService couponDistributionService;
    private final IssuedCouponRepository issuedCouponRepository;

    @PostMapping("/trigger")
    public ResponseEntity<List<IssuedCouponDTO>> trigger(@Valid @RequestBody TriggerRequest request) {
        return ResponseEntity.ok(couponDistributionService.triggerDistribution(request));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<IssuedCouponDTO>> getUserCoupons(@PathVariable Long userId) {
        return ResponseEntity.ok(couponDistributionService.getUserCoupons(userId));
    }

    @PostMapping("/use")
    public ResponseEntity<IssuedCouponDTO> useCoupon(@Valid @RequestBody UseCouponRequest request) {
        return ResponseEntity.ok(couponDistributionService.useCoupon(request.getCode(), request.getOrderAmount()));
    }

    @GetMapping
    public ResponseEntity<List<IssuedCouponDTO>> getAllCoupons() {
        List<IssuedCoupon> all = issuedCouponRepository.findAll();
        List<IssuedCouponDTO> dtos = all.stream().map(coupon -> {
            IssuedCouponDTO dto = new IssuedCouponDTO();
            dto.setId(coupon.getId());
            dto.setUserId(coupon.getUser().getId());
            dto.setUsername(coupon.getUser().getUsername());
            dto.setCouponTypeId(coupon.getCouponType().getId());
            dto.setCouponTypeName(coupon.getCouponType().getName());
            dto.setRuleId(coupon.getRule() != null ? coupon.getRule().getId() : null);
            dto.setCode(coupon.getCode());
            dto.setStatus(coupon.getStatus());
            dto.setIssuedAt(coupon.getIssuedAt());
            dto.setExpiresAt(coupon.getExpiresAt());
            dto.setUsedAt(coupon.getUsedAt());
            dto.setOrderAmount(coupon.getOrderAmount());
            dto.setDiscountAmount(coupon.getDiscountAmount());
            return dto;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }
}
