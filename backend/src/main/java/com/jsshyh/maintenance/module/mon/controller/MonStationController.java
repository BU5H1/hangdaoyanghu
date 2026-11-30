package com.jsshyh.maintenance.module.mon.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mon.entity.MonStation;
import com.jsshyh.maintenance.module.mon.service.MonStationService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 监测站点
 */
@RestController
@RequestMapping("/api/mon/station")
public class MonStationController extends BaseCrudController<MonStation> {

    private final MonStationService service;

    public MonStationController(MonStationService service) {
        this.service = service;
    }

    @Override
    protected IService<MonStation> svc() {
        return service;
    }
}
