package com.autocoupon.backend.controller;

import com.autocoupon.backend.dto.CouponTypeRequest;
import com.autocoupon.backend.entity.CouponType;
import com.autocoupon.backend.service.CouponTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coupon-types")
@RequiredArgsConstructor
public class CouponTypeController {

    private final CouponTypeService couponTypeService;

    @GetMapping
    public ResponseEntity<List<CouponType>> getAll() {
        return ResponseEntity.ok(couponTypeService.getAll());
    }

    @PostMapping
    public ResponseEntity<CouponType> create(@Valid @RequestBody CouponTypeRequest request) {
        return ResponseEntity.ok(couponTypeService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CouponType> getById(@PathVariable Long id) {
        return ResponseEntity.ok(couponTypeService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CouponType> update(@PathVariable Long id, @Valid @RequestBody CouponTypeRequest request) {
        return ResponseEntity.ok(couponTypeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        couponTypeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
