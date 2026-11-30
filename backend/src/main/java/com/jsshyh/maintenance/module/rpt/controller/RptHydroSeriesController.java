package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptHydroSeries;
import com.jsshyh.maintenance.module.rpt.service.RptHydroSeriesService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 水文气象时序统计
 */
@RestController
@RequestMapping("/api/rpt/hydro-series")
public class RptHydroSeriesController extends BaseCrudController<RptHydroSeries> {

    private final RptHydroSeriesService service;

    public RptHydroSeriesController(RptHydroSeriesService service) {
        this.service = service;
    }

    @Override
    protected IService<RptHydroSeries> svc() {
        return service;
    }
}
