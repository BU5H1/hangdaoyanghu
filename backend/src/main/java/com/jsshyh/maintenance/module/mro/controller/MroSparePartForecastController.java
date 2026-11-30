package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroSparePartForecast;
import com.jsshyh.maintenance.module.mro.service.MroSparePartForecastService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 备件消耗预测
 */
@RestController
@RequestMapping("/api/mro/spare-part-forecast")
public class MroSparePartForecastController extends BaseCrudController<MroSparePartForecast> {

    private final MroSparePartForecastService service;

    public MroSparePartForecastController(MroSparePartForecastService service) {
        this.service = service;
    }

    @Override
    protected IService<MroSparePartForecast> svc() {
        return service;
    }
}
