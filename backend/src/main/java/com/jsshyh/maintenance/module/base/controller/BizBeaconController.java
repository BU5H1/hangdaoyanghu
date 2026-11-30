package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizBeacon;
import com.jsshyh.maintenance.module.base.service.BizBeaconService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标基础信息
 */
@RestController
@RequestMapping("/api/base/beacon")
public class BizBeaconController extends BaseCrudController<BizBeacon> {

    private final BizBeaconService service;

    public BizBeaconController(BizBeaconService service) {
        this.service = service;
    }

    @Override
    protected IService<BizBeacon> svc() {
        return service;
    }
}
