package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptMetricAnomaly;
import com.jsshyh.maintenance.module.rpt.service.RptMetricAnomalyService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 报异常指标解读
 */
@RestController
@RequestMapping("/api/rpt/metric-anomaly")
public class RptMetricAnomalyController extends BaseCrudController<RptMetricAnomaly> {

    private final RptMetricAnomalyService service;

    public RptMetricAnomalyController(RptMetricAnomalyService service) {
        this.service = service;
    }

    @Override
    protected IService<RptMetricAnomaly> svc() {
        return service;
    }
}
