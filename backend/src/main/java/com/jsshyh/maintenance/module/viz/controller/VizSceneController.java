package com.jsshyh.maintenance.module.viz.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.viz.entity.VizScene;
import com.jsshyh.maintenance.module.viz.service.VizSceneService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 可视化场景
 */
@RestController
@RequestMapping("/api/viz/scene")
public class VizSceneController extends BaseCrudController<VizScene> {

    private final VizSceneService service;

    public VizSceneController(VizSceneService service) {
        this.service = service;
    }

    @Override
    protected IService<VizScene> svc() {
        return service;
    }
}
