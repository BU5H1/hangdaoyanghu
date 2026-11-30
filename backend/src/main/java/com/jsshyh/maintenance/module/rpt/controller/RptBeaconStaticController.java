package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptBeaconStatic;
import com.jsshyh.maintenance.module.rpt.service.RptBeaconStaticService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标静态信息统计
 */
@RestController
@RequestMapping("/api/rpt/beacon-static")
public class RptBeaconStaticController extends BaseCrudController<RptBeaconStatic> {

    private final RptBeaconStaticService service;

    public RptBeaconStaticController(RptBeaconStaticService service) {
        this.service = service;
    }

    @Override
    protected IService<RptBeaconStatic> svc() {
        return service;
    }
}
