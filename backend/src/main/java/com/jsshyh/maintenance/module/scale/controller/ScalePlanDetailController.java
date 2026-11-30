package com.jsshyh.maintenance.module.scale.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.scale.entity.ScalePlanDetail;
import com.jsshyh.maintenance.module.scale.service.ScalePlanDetailService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 计划尺度明细
 */
@RestController
@RequestMapping("/api/scale/plan-detail")
public class ScalePlanDetailController extends BaseCrudController<ScalePlanDetail> {

    private final ScalePlanDetailService service;

    public ScalePlanDetailController(ScalePlanDetailService service) {
        this.service = service;
    }

    @Override
    protected IService<ScalePlanDetail> svc() {
        return service;
    }
}
