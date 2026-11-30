package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubScaleAlarm;
import com.jsshyh.maintenance.module.pub.service.PubScaleAlarmService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 发布尺度报警
 */
@RestController
@RequestMapping("/api/pub/scale-alarm")
public class PubScaleAlarmController extends BaseCrudController<PubScaleAlarm> {

    private final PubScaleAlarmService service;

    public PubScaleAlarmController(PubScaleAlarmService service) {
        this.service = service;
    }

    @Override
    protected IService<PubScaleAlarm> svc() {
        return service;
    }
}
