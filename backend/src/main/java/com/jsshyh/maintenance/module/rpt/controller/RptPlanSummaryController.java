package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptPlanSummary;
import com.jsshyh.maintenance.module.rpt.service.RptPlanSummaryService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 生产计划统计
 */
@RestController
@RequestMapping("/api/rpt/plan-summary")
public class RptPlanSummaryController extends BaseCrudController<RptPlanSummary> {

    private final RptPlanSummaryService service;

    public RptPlanSummaryController(RptPlanSummaryService service) {
        this.service = service;
    }

    @Override
    protected IService<RptPlanSummary> svc() {
        return service;
    }
}
