package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobEventReport;
import com.jsshyh.maintenance.module.mob.service.MobEventReportService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 移动端事件上报
 */
@RestController
@RequestMapping("/api/mob/event-report")
public class MobEventReportController extends BaseCrudController<MobEventReport> {

    private final MobEventReportService service;

    public MobEventReportController(MobEventReportService service) {
        this.service = service;
    }

    @Override
    protected IService<MobEventReport> svc() {
        return service;
    }
}
