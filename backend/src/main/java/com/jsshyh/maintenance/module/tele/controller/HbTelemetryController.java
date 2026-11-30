package com.jsshyh.maintenance.module.tele.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.tele.entity.HbTelemetry;
import com.jsshyh.maintenance.module.tele.service.HbTelemetryService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 遥测数据
 */
@RestController
@RequestMapping("/api/tele/data")
public class HbTelemetryController extends BaseCrudController<HbTelemetry> {

    private final HbTelemetryService service;

    public HbTelemetryController(HbTelemetryService service) {
        this.service = service;
    }

    @Override
    protected IService<HbTelemetry> svc() {
        return service;
    }
}
