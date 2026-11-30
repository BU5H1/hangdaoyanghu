package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptPlanExec;
import com.jsshyh.maintenance.module.rpt.service.RptPlanExecService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 计划执行统计
 */
@RestController
@RequestMapping("/api/rpt/plan-exec")
public class RptPlanExecController extends BaseCrudController<RptPlanExec> {

    private final RptPlanExecService service;

    public RptPlanExecController(RptPlanExecService service) {
        this.service = service;
    }

    @Override
    protected IService<RptPlanExec> svc() {
        return service;
    }
}
