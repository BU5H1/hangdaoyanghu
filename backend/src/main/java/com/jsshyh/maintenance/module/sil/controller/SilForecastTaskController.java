package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilForecastTask;
import com.jsshyh.maintenance.module.sil.service.SilForecastTaskService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积预报任务
 */
@RestController
@RequestMapping("/api/sil/forecast-task")
public class SilForecastTaskController extends BaseCrudController<SilForecastTask> {

    private final SilForecastTaskService service;

    public SilForecastTaskController(SilForecastTaskService service) {
        this.service = service;
    }

    @Override
    protected IService<SilForecastTask> svc() {
        return service;
    }
}
