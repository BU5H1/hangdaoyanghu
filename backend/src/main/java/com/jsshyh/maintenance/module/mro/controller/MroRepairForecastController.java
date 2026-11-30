package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroRepairForecast;
import com.jsshyh.maintenance.module.mro.service.MroRepairForecastService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 维修技改建议
 */
@RestController
@RequestMapping("/api/mro/repair-forecast")
public class MroRepairForecastController extends BaseCrudController<MroRepairForecast> {

    private final MroRepairForecastService service;

    public MroRepairForecastController(MroRepairForecastService service) {
        this.service = service;
    }

    @Override
    protected IService<MroRepairForecast> svc() {
        return service;
    }
}
