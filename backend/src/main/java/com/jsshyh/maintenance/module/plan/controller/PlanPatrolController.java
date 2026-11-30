package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanPatrol;
import com.jsshyh.maintenance.module.plan.service.PlanPatrolService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查维护计划
 */
@RestController
@RequestMapping("/api/plan/patrol")
public class PlanPatrolController extends BaseCrudController<PlanPatrol> {

    private final PlanPatrolService service;

    public PlanPatrolController(PlanPatrolService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanPatrol> svc() {
        return service;
    }
}
