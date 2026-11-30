package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilThreshold;
import com.jsshyh.maintenance.module.sil.service.SilThresholdService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积预警阈值
 */
@RestController
@RequestMapping("/api/sil/threshold")
public class SilThresholdController extends BaseCrudController<SilThreshold> {

    private final SilThresholdService service;

    public SilThresholdController(SilThresholdService service) {
        this.service = service;
    }

    @Override
    protected IService<SilThreshold> svc() {
        return service;
    }
}
