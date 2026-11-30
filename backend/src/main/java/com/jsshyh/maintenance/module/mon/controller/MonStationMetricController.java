package com.jsshyh.maintenance.module.mon.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mon.entity.MonStationMetric;
import com.jsshyh.maintenance.module.mon.service.MonStationMetricService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 站点监测要素
 */
@RestController
@RequestMapping("/api/mon/station-metric")
public class MonStationMetricController extends BaseCrudController<MonStationMetric> {

    private final MonStationMetricService service;

    public MonStationMetricController(MonStationMetricService service) {
        this.service = service;
    }

    @Override
    protected IService<MonStationMetric> svc() {
        return service;
    }
}
