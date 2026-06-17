package com.autocoupon.backend.repository;

import com.autocoupon.backend.entity.CouponType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CouponTypeRepository extends JpaRepository<CouponType, Long> {
}
