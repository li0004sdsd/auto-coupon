package com.autocoupon.backend.repository;

import com.autocoupon.backend.entity.IssuedCoupon;
import com.autocoupon.backend.entity.IssuedCoupon.CouponStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface IssuedCouponRepository extends JpaRepository<IssuedCoupon, Long> {

    @Query("SELECT ic FROM IssuedCoupon ic WHERE ic.user.id = :userId")
    List<IssuedCoupon> findByUserId(@Param("userId") Long userId);

    Optional<IssuedCoupon> findByCode(String code);

    @Query("SELECT ic FROM IssuedCoupon ic WHERE ic.user.id = :userId AND ic.status = :status")
    List<IssuedCoupon> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") CouponStatus status);

    @Query("SELECT COUNT(ic) FROM IssuedCoupon ic WHERE ic.rule.id = :ruleId")
    long countByRuleId(@Param("ruleId") Long ruleId);

    @Query("SELECT COUNT(ic) FROM IssuedCoupon ic WHERE ic.rule.id = :ruleId AND ic.status = :status")
    long countByRuleIdAndStatus(@Param("ruleId") Long ruleId, @Param("status") CouponStatus status);

    List<IssuedCoupon> findByStatusAndExpiresAtBefore(CouponStatus status, LocalDateTime dateTime);

    @Query("SELECT COALESCE(SUM(ic.discountAmount), 0) FROM IssuedCoupon ic WHERE ic.status = 'USED'")
    BigDecimal sumDiscountAmountWhereUsed();

    @Query("SELECT COALESCE(SUM(ic.discountAmount), 0) FROM IssuedCoupon ic WHERE ic.rule.id = :ruleId AND ic.status = 'USED'")
    BigDecimal sumDiscountAmountByRuleIdAndUsed(@Param("ruleId") Long ruleId);
}
