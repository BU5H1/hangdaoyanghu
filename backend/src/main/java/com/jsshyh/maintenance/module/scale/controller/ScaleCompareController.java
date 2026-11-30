package com.jsshyh.maintenance.module.scale.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.scale.entity.ScaleCompare;
import com.jsshyh.maintenance.module.scale.service.ScaleCompareService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道尺度对比分析
 */
@RestController
@RequestMapping("/api/scale/compare")
public class ScaleCompareController extends BaseCrudController<ScaleCompare> {

    private final ScaleCompareService service;

    public ScaleCompareController(ScaleCompareService service) {
        this.service = service;
    }

    @Override
    protected IService<ScaleCompare> svc() {
        return service;
    }
}
