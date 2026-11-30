package com.jsshyh.maintenance.module.pln.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pln.entity.PlnPlanAdjust;
import com.jsshyh.maintenance.module.pln.service.PlnPlanAdjustService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 计划审批调整
 */
@RestController
@RequestMapping("/api/pln/plan-adjust")
public class PlnPlanAdjustController extends BaseCrudController<PlnPlanAdjust> {

    private final PlnPlanAdjustService service;

    public PlnPlanAdjustController(PlnPlanAdjustService service) {
        this.service = service;
    }

    @Override
    protected IService<PlnPlanAdjust> svc() {
        return service;
    }
}
