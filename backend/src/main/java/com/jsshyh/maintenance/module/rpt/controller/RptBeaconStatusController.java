package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptBeaconStatus;
import com.jsshyh.maintenance.module.rpt.service.RptBeaconStatusService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标运行状态统计
 */
@RestController
@RequestMapping("/api/rpt/beacon-status")
public class RptBeaconStatusController extends BaseCrudController<RptBeaconStatus> {

    private final RptBeaconStatusService service;

    public RptBeaconStatusController(RptBeaconStatusService service) {
        this.service = service;
    }

    @Override
    protected IService<RptBeaconStatus> svc() {
        return service;
    }
}
