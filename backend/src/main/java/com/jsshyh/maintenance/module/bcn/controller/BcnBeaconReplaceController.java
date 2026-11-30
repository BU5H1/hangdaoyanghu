package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnBeaconReplace;
import com.jsshyh.maintenance.module.bcn.service.BcnBeaconReplaceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标更换
 */
@RestController
@RequestMapping("/api/bcn/beacon-replace")
public class BcnBeaconReplaceController extends BaseCrudController<BcnBeaconReplace> {

    private final BcnBeaconReplaceService service;

    public BcnBeaconReplaceController(BcnBeaconReplaceService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnBeaconReplace> svc() {
        return service;
    }
}
