package com.autocoupon.backend;

import com.autocoupon.backend.service.CouponDistributionService;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.beans.factory.annotation.Autowired;

@SpringBootApplication
@EnableScheduling
public class AutoCouponApplication {

    @Autowired
    private CouponDistributionService couponDistributionService;

    public static void main(String[] args) {
        SpringApplication.run(AutoCouponApplication.class, args);
    }

    @Scheduled(fixedRate = 3600000)
    public void expireOldCoupons() {
        couponDistributionService.expireCoupons();
    }
}
