package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanPatrolTimed;
import com.jsshyh.maintenance.module.plan.service.PlanPatrolTimedService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查定时计划
 */
@RestController
@RequestMapping("/api/plan/patrol-timed")
public class PlanPatrolTimedController extends BaseCrudController<PlanPatrolTimed> {

    private final PlanPatrolTimedService service;

    public PlanPatrolTimedController(PlanPatrolTimedService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanPatrolTimed> svc() {
        return service;
    }
}
