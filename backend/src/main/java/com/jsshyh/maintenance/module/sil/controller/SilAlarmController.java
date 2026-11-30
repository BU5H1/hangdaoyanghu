package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilAlarm;
import com.jsshyh.maintenance.module.sil.service.SilAlarmService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积预警
 */
@RestController
@RequestMapping("/api/sil/alarm")
public class SilAlarmController extends BaseCrudController<SilAlarm> {

    private final SilAlarmService service;

    public SilAlarmController(SilAlarmService service) {
        this.service = service;
    }

    @Override
    protected IService<SilAlarm> svc() {
        return service;
    }
}
