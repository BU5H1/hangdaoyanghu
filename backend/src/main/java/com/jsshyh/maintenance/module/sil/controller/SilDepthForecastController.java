package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDepthForecast;
import com.jsshyh.maintenance.module.sil.service.SilDepthForecastService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道水深预报
 */
@RestController
@RequestMapping("/api/sil/depth-forecast")
public class SilDepthForecastController extends BaseCrudController<SilDepthForecast> {

    private final SilDepthForecastService service;

    public SilDepthForecastController(SilDepthForecastService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDepthForecast> svc() {
        return service;
    }
}
