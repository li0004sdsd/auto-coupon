package com.autocoupon.backend.controller;

import com.autocoupon.backend.dto.DistributionRuleRequest;
import com.autocoupon.backend.entity.DistributionRule;
import com.autocoupon.backend.service.DistributionRuleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
public class DistributionRuleController {

    private final DistributionRuleService distributionRuleService;

    @GetMapping
    public ResponseEntity<List<DistributionRule>> getAll() {
        return ResponseEntity.ok(distributionRuleService.getAll());
    }

    @PostMapping
    public ResponseEntity<DistributionRule> create(@Valid @RequestBody DistributionRuleRequest request) {
        return ResponseEntity.ok(distributionRuleService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DistributionRule> getById(@PathVariable Long id) {
        return ResponseEntity.ok(distributionRuleService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DistributionRule> update(@PathVariable Long id, @Valid @RequestBody DistributionRuleRequest request) {
        return ResponseEntity.ok(distributionRuleService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        distributionRuleService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
