package com.autocoupon.backend.service;

import com.autocoupon.backend.dto.AnalyticsDTO;
import com.autocoupon.backend.dto.RuleAnalyticsDTO;
import com.autocoupon.backend.entity.DistributionRule;
import com.autocoupon.backend.entity.IssuedCoupon;
import com.autocoupon.backend.entity.IssuedCoupon.CouponStatus;
import com.autocoupon.backend.repository.DistributionRuleRepository;
import com.autocoupon.backend.repository.IssuedCouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final IssuedCouponRepository issuedCouponRepository;
    private final DistributionRuleRepository distributionRuleRepository;

    public AnalyticsDTO getAnalytics() {
        List<IssuedCoupon> all = issuedCouponRepository.findAll();
        long totalIssued = all.size();
        long totalUsed = all.stream().filter(c -> c.getStatus() == CouponStatus.USED).count();
        double redemptionRate = totalIssued > 0 ? (double) totalUsed / totalIssued * 100 : 0.0;

        BigDecimal totalRevenueSaved = issuedCouponRepository.sumDiscountAmountWhereUsed();
        if (totalRevenueSaved == null) totalRevenueSaved = BigDecimal.ZERO;

        List<DistributionRule> activeRules = distributionRuleRepository.findByActiveTrue();
        List<RuleAnalyticsDTO> ruleAnalytics = activeRules.stream()
                .map(this::buildRuleAnalytics)
                .collect(Collectors.toList());

        return new AnalyticsDTO(totalIssued, totalUsed, redemptionRate, totalRevenueSaved, ruleAnalytics);
    }

    private RuleAnalyticsDTO buildRuleAnalytics(DistributionRule rule) {
        long ruleIssued = issuedCouponRepository.countByRuleId(rule.getId());
        long ruleUsed = issuedCouponRepository.countByRuleIdAndStatus(rule.getId(), CouponStatus.USED);
        double ruleRedemptionRate = ruleIssued > 0 ? (double) ruleUsed / ruleIssued * 100 : 0.0;
        BigDecimal revenueSaved = issuedCouponRepository.sumDiscountAmountByRuleIdAndUsed(rule.getId());
        if (revenueSaved == null) revenueSaved = BigDecimal.ZERO;
        return new RuleAnalyticsDTO(rule.getId(), rule.getName(), ruleIssued, ruleUsed, ruleRedemptionRate, revenueSaved);
    }
}
