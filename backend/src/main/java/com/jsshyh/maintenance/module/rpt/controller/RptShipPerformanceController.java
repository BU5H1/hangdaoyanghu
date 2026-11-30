package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptShipPerformance;
import com.jsshyh.maintenance.module.rpt.service.RptShipPerformanceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶运营绩效
 */
@RestController
@RequestMapping("/api/rpt/ship-performance")
public class RptShipPerformanceController extends BaseCrudController<RptShipPerformance> {

    private final RptShipPerformanceService service;

    public RptShipPerformanceController(RptShipPerformanceService service) {
        this.service = service;
    }

    @Override
    protected IService<RptShipPerformance> svc() {
        return service;
    }
}
