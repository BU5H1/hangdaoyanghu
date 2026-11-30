package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizVessel;
import com.jsshyh.maintenance.module.base.service.BizVesselService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶信息
 */
@RestController
@RequestMapping("/api/base/vessel")
public class BizVesselController extends BaseCrudController<BizVessel> {

    private final BizVesselService service;

    public BizVesselController(BizVesselService service) {
        this.service = service;
    }

    @Override
    protected IService<BizVessel> svc() {
        return service;
    }
}
