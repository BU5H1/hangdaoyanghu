package com.jsshyh.maintenance.module.shp.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.shp.entity.ShpGeofence;
import com.jsshyh.maintenance.module.shp.service.ShpGeofenceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 电子围栏
 */
@RestController
@RequestMapping("/api/shp/geofence")
public class ShpGeofenceController extends BaseCrudController<ShpGeofence> {

    private final ShpGeofenceService service;

    public ShpGeofenceController(ShpGeofenceService service) {
        this.service = service;
    }

    @Override
    protected IService<ShpGeofence> svc() {
        return service;
    }
}
