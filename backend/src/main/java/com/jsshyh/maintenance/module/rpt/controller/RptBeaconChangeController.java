package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptBeaconChange;
import com.jsshyh.maintenance.module.rpt.service.RptBeaconChangeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标异动统计
 */
@RestController
@RequestMapping("/api/rpt/beacon-change")
public class RptBeaconChangeController extends BaseCrudController<RptBeaconChange> {

    private final RptBeaconChangeService service;

    public RptBeaconChangeController(RptBeaconChangeService service) {
        this.service = service;
    }

    @Override
    protected IService<RptBeaconChange> svc() {
        return service;
    }
}
