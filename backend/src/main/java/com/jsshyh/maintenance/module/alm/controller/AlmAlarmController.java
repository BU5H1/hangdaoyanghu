package com.jsshyh.maintenance.module.alm.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.alm.entity.AlmAlarm;
import com.jsshyh.maintenance.module.alm.service.AlmAlarmService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 统一告警
 */
@RestController
@RequestMapping("/api/alm/alarm")
public class AlmAlarmController extends BaseCrudController<AlmAlarm> {

    private final AlmAlarmService service;

    public AlmAlarmController(AlmAlarmService service) {
        this.service = service;
    }

    @Override
    protected IService<AlmAlarm> svc() {
        return service;
    }
}
