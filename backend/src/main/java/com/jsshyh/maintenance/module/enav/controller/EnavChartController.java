package com.jsshyh.maintenance.module.enav.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.enav.entity.EnavChart;
import com.jsshyh.maintenance.module.enav.service.EnavChartService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 电子航道图数据
 */
@RestController
@RequestMapping("/api/enav/chart")
public class EnavChartController extends BaseCrudController<EnavChart> {

    private final EnavChartService service;

    public EnavChartController(EnavChartService service) {
        this.service = service;
    }

    @Override
    protected IService<EnavChart> svc() {
        return service;
    }
}
