package com.jsshyh.maintenance.module.enav.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.enav.entity.EnavFeature;
import com.jsshyh.maintenance.module.enav.service.EnavFeatureService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道空间要素
 */
@RestController
@RequestMapping("/api/enav/feature")
public class EnavFeatureController extends BaseCrudController<EnavFeature> {

    private final EnavFeatureService service;

    public EnavFeatureController(EnavFeatureService service) {
        this.service = service;
    }

    @Override
    protected IService<EnavFeature> svc() {
        return service;
    }
}
