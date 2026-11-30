package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatDemandForecast;
import com.jsshyh.maintenance.module.mat.service.MatDemandForecastService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资需求预测
 */
@RestController
@RequestMapping("/api/mat/demand-forecast")
public class MatDemandForecastController extends BaseCrudController<MatDemandForecast> {

    private final MatDemandForecastService service;

    public MatDemandForecastController(MatDemandForecastService service) {
        this.service = service;
    }

    @Override
    protected IService<MatDemandForecast> svc() {
        return service;
    }
}
