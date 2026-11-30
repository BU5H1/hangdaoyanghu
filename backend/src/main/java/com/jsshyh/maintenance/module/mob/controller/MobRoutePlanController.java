package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobRoutePlan;
import com.jsshyh.maintenance.module.mob.service.MobRoutePlanService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查路径规划
 */
@RestController
@RequestMapping("/api/mob/route-plan")
public class MobRoutePlanController extends BaseCrudController<MobRoutePlan> {

    private final MobRoutePlanService service;

    public MobRoutePlanController(MobRoutePlanService service) {
        this.service = service;
    }

    @Override
    protected IService<MobRoutePlan> svc() {
        return service;
    }
}
