package com.autocoupon.backend.service;

import com.autocoupon.backend.dto.DistributionRuleRequest;
import com.autocoupon.backend.entity.CouponType;
import com.autocoupon.backend.entity.DistributionRule;
import com.autocoupon.backend.repository.CouponTypeRepository;
import com.autocoupon.backend.repository.DistributionRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DistributionRuleService {

    private final DistributionRuleRepository distributionRuleRepository;
    private final CouponTypeRepository couponTypeRepository;

    public DistributionRule create(DistributionRuleRequest request) {
        CouponType couponType = couponTypeRepository.findById(request.getCouponTypeId())
                .orElseThrow(() -> new RuntimeException("CouponType not found with id: " + request.getCouponTypeId()));
        DistributionRule rule = new DistributionRule();
        rule.setName(request.getName());
        rule.setDescription(request.getDescription());
        rule.setTriggerEvent(request.getTriggerEvent());
        rule.setAudienceCondition(request.getAudienceCondition());
        rule.setCouponType(couponType);
        rule.setActive(true);
        rule.setPriority(request.getPriority() != null ? request.getPriority() : 0);
        rule.setMaxIssuances(request.getMaxIssuances() != null ? request.getMaxIssuances() : -1);
        rule.setCurrentIssuances(0);
        return distributionRuleRepository.save(rule);
    }

    public List<DistributionRule> getAll() {
        return distributionRuleRepository.findAll();
    }

    public DistributionRule getById(Long id) {
        return distributionRuleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("DistributionRule not found with id: " + id));
    }

    public DistributionRule update(Long id, DistributionRuleRequest request) {
        DistributionRule rule = getById(id);
        CouponType couponType = couponTypeRepository.findById(request.getCouponTypeId())
                .orElseThrow(() -> new RuntimeException("CouponType not found with id: " + request.getCouponTypeId()));
        rule.setName(request.getName());
        rule.setDescription(request.getDescription());
        rule.setTriggerEvent(request.getTriggerEvent());
        rule.setAudienceCondition(request.getAudienceCondition());
        rule.setCouponType(couponType);
        if (request.getPriority() != null) rule.setPriority(request.getPriority());
        if (request.getMaxIssuances() != null) rule.setMaxIssuances(request.getMaxIssuances());
        return distributionRuleRepository.save(rule);
    }

    public void delete(Long id) {
        DistributionRule rule = getById(id);
        rule.setActive(false);
        distributionRuleRepository.save(rule);
    }
}
