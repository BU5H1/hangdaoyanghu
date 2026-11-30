package com.jsshyh.maintenance.module.viz.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.viz.entity.VizMetricPanel;
import com.jsshyh.maintenance.module.viz.service.VizMetricPanelService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 专题指标面板
 */
@RestController
@RequestMapping("/api/viz/metric-panel")
public class VizMetricPanelController extends BaseCrudController<VizMetricPanel> {

    private final VizMetricPanelService service;

    public VizMetricPanelController(VizMetricPanelService service) {
        this.service = service;
    }

    @Override
    protected IService<VizMetricPanel> svc() {
        return service;
    }
}
