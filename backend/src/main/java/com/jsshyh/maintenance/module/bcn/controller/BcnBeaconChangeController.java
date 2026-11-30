package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnBeaconChange;
import com.jsshyh.maintenance.module.bcn.service.BcnBeaconChangeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标异动
 */
@RestController
@RequestMapping("/api/bcn/beacon-change")
public class BcnBeaconChangeController extends BaseCrudController<BcnBeaconChange> {

    private final BcnBeaconChangeService service;

    public BcnBeaconChangeController(BcnBeaconChangeService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnBeaconChange> svc() {
        return service;
    }
}
