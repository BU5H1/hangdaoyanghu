package com.jsshyh.maintenance.module.mon.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mon.entity.MonDataQuality;
import com.jsshyh.maintenance.module.mon.service.MonDataQualityService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 监测数据质控
 */
@RestController
@RequestMapping("/api/mon/data-quality")
public class MonDataQualityController extends BaseCrudController<MonDataQuality> {

    private final MonDataQualityService service;

    public MonDataQualityController(MonDataQualityService service) {
        this.service = service;
    }

    @Override
    protected IService<MonDataQuality> svc() {
        return service;
    }
}
