package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilPeriodStat;
import com.jsshyh.maintenance.module.sil.service.SilPeriodStatService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 周期性淤积统计
 */
@RestController
@RequestMapping("/api/sil/period-stat")
public class SilPeriodStatController extends BaseCrudController<SilPeriodStat> {

    private final SilPeriodStatService service;

    public SilPeriodStatController(SilPeriodStatService service) {
        this.service = service;
    }

    @Override
    protected IService<SilPeriodStat> svc() {
        return service;
    }
}
