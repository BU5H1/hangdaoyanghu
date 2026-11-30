package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDeviceMaint;
import com.jsshyh.maintenance.module.sil.service.SilDeviceMaintService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 回淤终端运维
 */
@RestController
@RequestMapping("/api/sil/device-maint")
public class SilDeviceMaintController extends BaseCrudController<SilDeviceMaint> {

    private final SilDeviceMaintService service;

    public SilDeviceMaintController(SilDeviceMaintService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDeviceMaint> svc() {
        return service;
    }
}
