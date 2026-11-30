package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilImpact;
import com.jsshyh.maintenance.module.sil.service.SilImpactService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积影响范围
 */
@RestController
@RequestMapping("/api/sil/impact")
public class SilImpactController extends BaseCrudController<SilImpact> {

    private final SilImpactService service;

    public SilImpactController(SilImpactService service) {
        this.service = service;
    }

    @Override
    protected IService<SilImpact> svc() {
        return service;
    }
}
