package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDepthCompare;
import com.jsshyh.maintenance.module.sil.service.SilDepthCompareService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 水深变化对比
 */
@RestController
@RequestMapping("/api/sil/depth-compare")
public class SilDepthCompareController extends BaseCrudController<SilDepthCompare> {

    private final SilDepthCompareService service;

    public SilDepthCompareController(SilDepthCompareService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDepthCompare> svc() {
        return service;
    }
}
