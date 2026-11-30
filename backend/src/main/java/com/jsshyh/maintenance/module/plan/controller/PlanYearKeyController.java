package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanYearKey;
import com.jsshyh.maintenance.module.plan.service.PlanYearKeyService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 当年重点项目库
 */
@RestController
@RequestMapping("/api/plan/year-key")
public class PlanYearKeyController extends BaseCrudController<PlanYearKey> {

    private final PlanYearKeyService service;

    public PlanYearKeyController(PlanYearKeyService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanYearKey> svc() {
        return service;
    }
}
