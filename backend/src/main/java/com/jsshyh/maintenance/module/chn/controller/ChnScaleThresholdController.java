package com.jsshyh.maintenance.module.chn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.chn.entity.ChnScaleThreshold;
import com.jsshyh.maintenance.module.chn.service.ChnScaleThresholdService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度预警阈值
 */
@RestController
@RequestMapping("/api/chn/scale-threshold")
public class ChnScaleThresholdController extends BaseCrudController<ChnScaleThreshold> {

    private final ChnScaleThresholdService service;

    public ChnScaleThresholdController(ChnScaleThresholdService service) {
        this.service = service;
    }

    @Override
    protected IService<ChnScaleThreshold> svc() {
        return service;
    }
}
