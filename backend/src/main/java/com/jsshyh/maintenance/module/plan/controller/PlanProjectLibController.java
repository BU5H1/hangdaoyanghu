package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanProjectLib;
import com.jsshyh.maintenance.module.plan.service.PlanProjectLibService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 重点项目库
 */
@RestController
@RequestMapping("/api/plan/project-lib")
public class PlanProjectLibController extends BaseCrudController<PlanProjectLib> {

    private final PlanProjectLibService service;

    public PlanProjectLibController(PlanProjectLibService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanProjectLib> svc() {
        return service;
    }
}
