package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnBeaconAlarm;
import com.jsshyh.maintenance.module.bcn.service.BcnBeaconAlarmService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标异常告警
 */
@RestController
@RequestMapping("/api/bcn/beacon-alarm")
public class BcnBeaconAlarmController extends BaseCrudController<BcnBeaconAlarm> {

    private final BcnBeaconAlarmService service;

    public BcnBeaconAlarmController(BcnBeaconAlarmService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnBeaconAlarm> svc() {
        return service;
    }
}
