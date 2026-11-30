package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDevice;
import com.jsshyh.maintenance.module.sil.service.SilDeviceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 回淤监测终端
 */
@RestController
@RequestMapping("/api/sil/device")
public class SilDeviceController extends BaseCrudController<SilDevice> {

    private final SilDeviceService service;

    public SilDeviceController(SilDeviceService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDevice> svc() {
        return service;
    }
}
