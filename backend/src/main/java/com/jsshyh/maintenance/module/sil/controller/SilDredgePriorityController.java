package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDredgePriority;
import com.jsshyh.maintenance.module.sil.service.SilDredgePriorityService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 疏浚优先级
 */
@RestController
@RequestMapping("/api/sil/dredge-priority")
public class SilDredgePriorityController extends BaseCrudController<SilDredgePriority> {

    private final SilDredgePriorityService service;

    public SilDredgePriorityController(SilDredgePriorityService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDredgePriority> svc() {
        return service;
    }
}
