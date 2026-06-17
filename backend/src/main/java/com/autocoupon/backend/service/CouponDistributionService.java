package com.autocoupon.backend.service;

import com.autocoupon.backend.dto.IssuedCouponDTO;
import com.autocoupon.backend.dto.TriggerRequest;
import com.autocoupon.backend.entity.*;
import com.autocoupon.backend.entity.CouponType.DiscountType;
import com.autocoupon.backend.entity.IssuedCoupon.CouponStatus;
import com.autocoupon.backend.repository.DistributionRuleRepository;
import com.autocoupon.backend.repository.IssuedCouponRepository;
import com.autocoupon.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CouponDistributionService {

    private final DistributionRuleRepository distributionRuleRepository;
    private final IssuedCouponRepository issuedCouponRepository;
    private final UserRepository userRepository;

    @Transactional
    public List<IssuedCouponDTO> triggerDistribution(TriggerRequest request) {
        List<DistributionRule> activeRules = distributionRuleRepository.findByActiveTrue();
        List<DistributionRule> matchingRules = activeRules.stream()
                .filter(r -> r.getTriggerEvent().equals(request.getEvent()))
                .sorted((a, b) -> Integer.compare(b.getPriority(), a.getPriority()))
                .collect(Collectors.toList());

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));

        List<IssuedCouponDTO> issued = new ArrayList<>();

        for (DistributionRule rule : matchingRules) {
            if (rule.getMaxIssuances() != -1 && rule.getCurrentIssuances() >= rule.getMaxIssuances()) {
                log.info("Rule {} exhausted, skipping", rule.getId());
                continue;
            }

            log.info("Issuing coupon for rule {} to user {}", rule.getId(), user.getId());

            String code = UUID.randomUUID().toString().substring(0, 8).toUpperCase()
                    + "-R" + rule.getId()
                    + "-U" + user.getId()
                    + "-" + System.currentTimeMillis();

            LocalDateTime expiresAt = LocalDateTime.now().plusDays(rule.getCouponType().getValidityDays());

            IssuedCoupon coupon = new IssuedCoupon();
            coupon.setUser(user);
            coupon.setCouponType(rule.getCouponType());
            coupon.setRule(rule);
            coupon.setCode(code);
            coupon.setStatus(CouponStatus.ACTIVE);
            coupon.setIssuedAt(LocalDateTime.now());
            coupon.setExpiresAt(expiresAt);

            issuedCouponRepository.save(coupon);

            rule.setCurrentIssuances(rule.getCurrentIssuances() + 1);
            distributionRuleRepository.save(rule);

            issued.add(toDTO(coupon));
        }

        return issued;
    }

    public List<IssuedCouponDTO> getUserCoupons(Long userId) {
        return issuedCouponRepository.findByUserId(userId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public IssuedCouponDTO useCoupon(String code, BigDecimal orderAmount) {
        IssuedCoupon coupon = issuedCouponRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Coupon not found with code: " + code));

        if (coupon.getStatus() != CouponStatus.ACTIVE) {
            throw new RuntimeException("Coupon is not active. Current status: " + coupon.getStatus());
        }

        if (coupon.getExpiresAt() != null && LocalDateTime.now().isAfter(coupon.getExpiresAt())) {
            coupon.setStatus(CouponStatus.EXPIRED);
            issuedCouponRepository.save(coupon);
            throw new RuntimeException("Coupon has expired");
        }

        CouponType couponType = coupon.getCouponType();
        BigDecimal effectiveOrderAmount = orderAmount != null ? orderAmount : BigDecimal.ZERO;

        if (couponType.getMinOrderAmount() != null
                && effectiveOrderAmount.compareTo(couponType.getMinOrderAmount()) < 0) {
            throw new RuntimeException("Order amount " + effectiveOrderAmount
                    + " is below minimum required amount " + couponType.getMinOrderAmount());
        }

        BigDecimal discountAmount;
        if (couponType.getDiscountType() == DiscountType.PERCENTAGE) {
            discountAmount = effectiveOrderAmount
                    .multiply(couponType.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            discountAmount = couponType.getDiscountValue();
        }

        coupon.setStatus(CouponStatus.USED);
        coupon.setUsedAt(LocalDateTime.now());
        coupon.setOrderAmount(effectiveOrderAmount);
        coupon.setDiscountAmount(discountAmount);
        issuedCouponRepository.save(coupon);

        return toDTO(coupon);
    }

    @Transactional
    public void expireCoupons() {
        List<IssuedCoupon> expiredCoupons = issuedCouponRepository
                .findByStatusAndExpiresAtBefore(CouponStatus.ACTIVE, LocalDateTime.now());
        for (IssuedCoupon coupon : expiredCoupons) {
            coupon.setStatus(CouponStatus.EXPIRED);
        }
        if (!expiredCoupons.isEmpty()) {
            issuedCouponRepository.saveAll(expiredCoupons);
            log.info("Expired {} coupons", expiredCoupons.size());
        }
    }

    private IssuedCouponDTO toDTO(IssuedCoupon coupon) {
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
    }
}
