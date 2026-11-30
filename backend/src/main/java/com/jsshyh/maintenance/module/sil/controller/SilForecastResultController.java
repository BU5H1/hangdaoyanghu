package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilForecastResult;
import com.jsshyh.maintenance.module.sil.service.SilForecastResultService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积预报结果
 */
@RestController
@RequestMapping("/api/sil/forecast-result")
public class SilForecastResultController extends BaseCrudController<SilForecastResult> {

    private final SilForecastResultService service;

    public SilForecastResultController(SilForecastResultService service) {
        this.service = service;
    }

    @Override
    protected IService<SilForecastResult> svc() {
        return service;
    }
}
