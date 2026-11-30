package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnBeaconMaterial;
import com.jsshyh.maintenance.module.bcn.service.BcnBeaconMaterialService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标器材配置
 */
@RestController
@RequestMapping("/api/bcn/beacon-material")
public class BcnBeaconMaterialController extends BaseCrudController<BcnBeaconMaterial> {

    private final BcnBeaconMaterialService service;

    public BcnBeaconMaterialController(BcnBeaconMaterialService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnBeaconMaterial> svc() {
        return service;
    }
}
