package com.autocoupon.backend.repository;

import com.autocoupon.backend.entity.DistributionRule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DistributionRuleRepository extends JpaRepository<DistributionRule, Long> {
    List<DistributionRule> findByActiveTrue();
    List<DistributionRule> findByTriggerEvent(String triggerEvent);
}
