package com.jsshyh.maintenance.module.em.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.em.entity.EmPlan;
import com.jsshyh.maintenance.module.em.service.EmPlanService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 应急预案
 */
@RestController
@RequestMapping("/api/em/plan")
public class EmPlanController extends BaseCrudController<EmPlan> {

    private final EmPlanService service;

    public EmPlanController(EmPlanService service) {
        this.service = service;
    }

    @Override
    protected IService<EmPlan> svc() {
        return service;
    }
}
