package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptBeaconMaterial;
import com.jsshyh.maintenance.module.rpt.service.RptBeaconMaterialService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标器材使用统计
 */
@RestController
@RequestMapping("/api/rpt/beacon-material")
public class RptBeaconMaterialController extends BaseCrudController<RptBeaconMaterial> {

    private final RptBeaconMaterialService service;

    public RptBeaconMaterialController(RptBeaconMaterialService service) {
        this.service = service;
    }

    @Override
    protected IService<RptBeaconMaterial> svc() {
        return service;
    }
}
