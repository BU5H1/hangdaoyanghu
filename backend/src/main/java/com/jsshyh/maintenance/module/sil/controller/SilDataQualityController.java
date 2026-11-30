package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDataQuality;
import com.jsshyh.maintenance.module.sil.service.SilDataQualityService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 回淤数据质控
 */
@RestController
@RequestMapping("/api/sil/data-quality")
public class SilDataQualityController extends BaseCrudController<SilDataQuality> {

    private final SilDataQualityService service;

    public SilDataQualityController(SilDataQualityService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDataQuality> svc() {
        return service;
    }
}
