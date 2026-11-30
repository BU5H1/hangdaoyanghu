package com.jsshyh.maintenance.module.shp.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.shp.entity.ShpRealtimeStatus;
import com.jsshyh.maintenance.module.shp.service.ShpRealtimeStatusService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶实时状态
 */
@RestController
@RequestMapping("/api/shp/realtime-status")
public class ShpRealtimeStatusController extends BaseCrudController<ShpRealtimeStatus> {

    private final ShpRealtimeStatusService service;

    public ShpRealtimeStatusController(ShpRealtimeStatusService service) {
        this.service = service;
    }

    @Override
    protected IService<ShpRealtimeStatus> svc() {
        return service;
    }
}
