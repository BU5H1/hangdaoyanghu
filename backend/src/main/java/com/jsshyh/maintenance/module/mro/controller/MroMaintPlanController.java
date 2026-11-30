package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroMaintPlan;
import com.jsshyh.maintenance.module.mro.service.MroMaintPlanService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 维保保养计划
 */
@RestController
@RequestMapping("/api/mro/maint-plan")
public class MroMaintPlanController extends BaseCrudController<MroMaintPlan> {

    private final MroMaintPlanService service;

    public MroMaintPlanController(MroMaintPlanService service) {
        this.service = service;
    }

    @Override
    protected IService<MroMaintPlan> svc() {
        return service;
    }
}
