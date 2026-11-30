package com.jsshyh.maintenance.module.mon.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mon.entity.MonDeviceRuntime;
import com.jsshyh.maintenance.module.mon.service.MonDeviceRuntimeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 监测设备运行
 */
@RestController
@RequestMapping("/api/mon/device-runtime")
public class MonDeviceRuntimeController extends BaseCrudController<MonDeviceRuntime> {

    private final MonDeviceRuntimeService service;

    public MonDeviceRuntimeController(MonDeviceRuntimeService service) {
        this.service = service;
    }

    @Override
    protected IService<MonDeviceRuntime> svc() {
        return service;
    }
}
