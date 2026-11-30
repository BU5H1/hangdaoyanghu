package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilMultiPeriod;
import com.jsshyh.maintenance.module.sil.service.SilMultiPeriodService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 多期淤积对比
 */
@RestController
@RequestMapping("/api/sil/multi-period")
public class SilMultiPeriodController extends BaseCrudController<SilMultiPeriod> {

    private final SilMultiPeriodService service;

    public SilMultiPeriodController(SilMultiPeriodService service) {
        this.service = service;
    }

    @Override
    protected IService<SilMultiPeriod> svc() {
        return service;
    }
}
