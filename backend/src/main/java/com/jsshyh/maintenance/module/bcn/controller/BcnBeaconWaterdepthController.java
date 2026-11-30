package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnBeaconWaterdepth;
import com.jsshyh.maintenance.module.bcn.service.BcnBeaconWaterdepthService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标周边水深
 */
@RestController
@RequestMapping("/api/bcn/beacon-waterdepth")
public class BcnBeaconWaterdepthController extends BaseCrudController<BcnBeaconWaterdepth> {

    private final BcnBeaconWaterdepthService service;

    public BcnBeaconWaterdepthController(BcnBeaconWaterdepthService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnBeaconWaterdepth> svc() {
        return service;
    }
}
