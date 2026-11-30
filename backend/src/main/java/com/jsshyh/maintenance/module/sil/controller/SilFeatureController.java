package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilFeature;
import com.jsshyh.maintenance.module.sil.service.SilFeatureService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积特征提取
 */
@RestController
@RequestMapping("/api/sil/feature")
public class SilFeatureController extends BaseCrudController<SilFeature> {

    private final SilFeatureService service;

    public SilFeatureController(SilFeatureService service) {
        this.service = service;
    }

    @Override
    protected IService<SilFeature> svc() {
        return service;
    }
}
