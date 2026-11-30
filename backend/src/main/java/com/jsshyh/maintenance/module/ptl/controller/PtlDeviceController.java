package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlDevice;
import com.jsshyh.maintenance.module.ptl.service.PtlDeviceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查设备
 */
@RestController
@RequestMapping("/api/ptl/device")
public class PtlDeviceController extends BaseCrudController<PtlDevice> {

    private final PtlDeviceService service;

    public PtlDeviceController(PtlDeviceService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlDevice> svc() {
        return service;
    }
}
