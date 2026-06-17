package com.autocoupon.backend.service;

import com.autocoupon.backend.dto.CouponTypeRequest;
import com.autocoupon.backend.entity.CouponType;
import com.autocoupon.backend.repository.CouponTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CouponTypeService {

    private final CouponTypeRepository couponTypeRepository;

    public CouponType create(CouponTypeRequest request) {
        CouponType couponType = new CouponType();
        couponType.setName(request.getName());
        couponType.setDescription(request.getDescription());
        couponType.setDiscountType(request.getDiscountType());
        couponType.setDiscountValue(request.getDiscountValue());
        couponType.setMinOrderAmount(request.getMinOrderAmount() != null ? request.getMinOrderAmount() : BigDecimal.ZERO);
        couponType.setValidityDays(request.getValidityDays());
        couponType.setMaxUses(request.getMaxUses());
        couponType.setActive(true);
        return couponTypeRepository.save(couponType);
    }

    public List<CouponType> getAll() {
        return couponTypeRepository.findAll();
    }

    public CouponType getById(Long id) {
        return couponTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("CouponType not found with id: " + id));
    }

    public CouponType update(Long id, CouponTypeRequest request) {
        CouponType couponType = getById(id);
        couponType.setName(request.getName());
        couponType.setDescription(request.getDescription());
        couponType.setDiscountType(request.getDiscountType());
        couponType.setDiscountValue(request.getDiscountValue());
        couponType.setMinOrderAmount(request.getMinOrderAmount() != null ? request.getMinOrderAmount() : BigDecimal.ZERO);
        couponType.setValidityDays(request.getValidityDays());
        couponType.setMaxUses(request.getMaxUses());
        return couponTypeRepository.save(couponType);
    }

    public void delete(Long id) {
        CouponType couponType = getById(id);
        couponType.setActive(false);
        couponTypeRepository.save(couponType);
    }
}
