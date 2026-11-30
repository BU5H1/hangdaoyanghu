package com.jsshyh.maintenance.module.mon.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mon.entity.MonObservation;
import com.jsshyh.maintenance.module.mon.service.MonObservationService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 监测观测数据
 */
@RestController
@RequestMapping("/api/mon/observation")
public class MonObservationController extends BaseCrudController<MonObservation> {

    private final MonObservationService service;

    public MonObservationController(MonObservationService service) {
        this.service = service;
    }

    @Override
    protected IService<MonObservation> svc() {
        return service;
    }
}
