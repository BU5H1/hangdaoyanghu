package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilForecastCompare;
import com.jsshyh.maintenance.module.sil.service.SilForecastCompareService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 预报实测对比
 */
@RestController
@RequestMapping("/api/sil/forecast-compare")
public class SilForecastCompareController extends BaseCrudController<SilForecastCompare> {

    private final SilForecastCompareService service;

    public SilForecastCompareController(SilForecastCompareService service) {
        this.service = service;
    }

    @Override
    protected IService<SilForecastCompare> svc() {
        return service;
    }
}
