package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilMaintTiming;
import com.jsshyh.maintenance.module.sil.service.SilMaintTimingService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护时机推荐
 */
@RestController
@RequestMapping("/api/sil/maint-timing")
public class SilMaintTimingController extends BaseCrudController<SilMaintTiming> {

    private final SilMaintTimingService service;

    public SilMaintTimingController(SilMaintTimingService service) {
        this.service = service;
    }

    @Override
    protected IService<SilMaintTiming> svc() {
        return service;
    }
}
