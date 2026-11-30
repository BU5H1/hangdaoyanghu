package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilCapacity;
import com.jsshyh.maintenance.module.sil.service.SilCapacityService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度保障能力评估
 */
@RestController
@RequestMapping("/api/sil/capacity")
public class SilCapacityController extends BaseCrudController<SilCapacity> {

    private final SilCapacityService service;

    public SilCapacityController(SilCapacityService service) {
        this.service = service;
    }

    @Override
    protected IService<SilCapacity> svc() {
        return service;
    }
}
