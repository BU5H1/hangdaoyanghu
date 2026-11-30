package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizSignal;
import com.jsshyh.maintenance.module.base.service.BizSignalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 信号标志
 */
@RestController
@RequestMapping("/api/base/signal")
public class BizSignalController extends BaseCrudController<BizSignal> {

    private final BizSignalService service;

    public BizSignalController(BizSignalService service) {
        this.service = service;
    }

    @Override
    protected IService<BizSignal> svc() {
        return service;
    }
}
