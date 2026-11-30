package com.jsshyh.maintenance.module.scale.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.scale.entity.ScalePlan;
import com.jsshyh.maintenance.module.scale.service.ScalePlanService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道养护计划尺度
 */
@RestController
@RequestMapping("/api/scale/plan")
public class ScalePlanController extends BaseCrudController<ScalePlan> {

    private final ScalePlanService service;

    public ScalePlanController(ScalePlanService service) {
        this.service = service;
    }

    @Override
    protected IService<ScalePlan> svc() {
        return service;
    }
}
