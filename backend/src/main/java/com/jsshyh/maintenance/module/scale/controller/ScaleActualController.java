package com.jsshyh.maintenance.module.scale.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.scale.entity.ScaleActual;
import com.jsshyh.maintenance.module.scale.service.ScaleActualService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道实际维护尺度
 */
@RestController
@RequestMapping("/api/scale/actual")
public class ScaleActualController extends BaseCrudController<ScaleActual> {

    private final ScaleActualService service;

    public ScaleActualController(ScaleActualService service) {
        this.service = service;
    }

    @Override
    protected IService<ScaleActual> svc() {
        return service;
    }
}
