package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroLifecycle;
import com.jsshyh.maintenance.module.mro.service.MroLifecycleService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 机务全生命周期
 */
@RestController
@RequestMapping("/api/mro/lifecycle")
public class MroLifecycleController extends BaseCrudController<MroLifecycle> {

    private final MroLifecycleService service;

    public MroLifecycleController(MroLifecycleService service) {
        this.service = service;
    }

    @Override
    protected IService<MroLifecycle> svc() {
        return service;
    }
}
