package com.jsshyh.maintenance.module.viz.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.viz.entity.VizLayer;
import com.jsshyh.maintenance.module.viz.service.VizLayerService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 可视化图层
 */
@RestController
@RequestMapping("/api/viz/layer")
public class VizLayerController extends BaseCrudController<VizLayer> {

    private final VizLayerService service;

    public VizLayerController(VizLayerService service) {
        this.service = service;
    }

    @Override
    protected IService<VizLayer> svc() {
        return service;
    }
}
