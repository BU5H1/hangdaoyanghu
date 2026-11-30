package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroDevice;
import com.jsshyh.maintenance.module.mro.service.MroDeviceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶设备档案
 */
@RestController
@RequestMapping("/api/mro/device")
public class MroDeviceController extends BaseCrudController<MroDevice> {

    private final MroDeviceService service;

    public MroDeviceController(MroDeviceService service) {
        this.service = service;
    }

    @Override
    protected IService<MroDevice> svc() {
        return service;
    }
}
