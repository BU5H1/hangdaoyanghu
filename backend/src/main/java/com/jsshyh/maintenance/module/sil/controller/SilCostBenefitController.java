package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilCostBenefit;
import com.jsshyh.maintenance.module.sil.service.SilCostBenefitService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 降本增效评估
 */
@RestController
@RequestMapping("/api/sil/cost-benefit")
public class SilCostBenefitController extends BaseCrudController<SilCostBenefit> {

    private final SilCostBenefitService service;

    public SilCostBenefitController(SilCostBenefitService service) {
        this.service = service;
    }

    @Override
    protected IService<SilCostBenefit> svc() {
        return service;
    }
}
