package com.jsshyh.maintenance.module.viz.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.viz.entity.VizCompare;
import com.jsshyh.maintenance.module.viz.service.VizCompareService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 历年变化对比
 */
@RestController
@RequestMapping("/api/viz/compare")
public class VizCompareController extends BaseCrudController<VizCompare> {

    private final VizCompareService service;

    public VizCompareController(VizCompareService service) {
        this.service = service;
    }

    @Override
    protected IService<VizCompare> svc() {
        return service;
    }
}
