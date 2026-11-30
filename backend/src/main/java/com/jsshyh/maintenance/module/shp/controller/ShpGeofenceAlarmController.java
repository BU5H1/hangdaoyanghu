package com.jsshyh.maintenance.module.shp.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.shp.entity.ShpGeofenceAlarm;
import com.jsshyh.maintenance.module.shp.service.ShpGeofenceAlarmService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 围栏告警
 */
@RestController
@RequestMapping("/api/shp/geofence-alarm")
public class ShpGeofenceAlarmController extends BaseCrudController<ShpGeofenceAlarm> {

    private final ShpGeofenceAlarmService service;

    public ShpGeofenceAlarmController(ShpGeofenceAlarmService service) {
        this.service = service;
    }

    @Override
    protected IService<ShpGeofenceAlarm> svc() {
        return service;
    }
}
