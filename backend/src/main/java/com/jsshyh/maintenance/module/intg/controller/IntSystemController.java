package com.jsshyh.maintenance.module.intg.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.intg.entity.IntSystem;
import com.jsshyh.maintenance.module.intg.service.IntSystemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 外部系统
 */
@RestController
@RequestMapping("/api/intg/system")
public class IntSystemController extends BaseCrudController<IntSystem> {

    private final IntSystemService service;

    public IntSystemController(IntSystemService service) {
        this.service = service;
    }

    @Override
    protected IService<IntSystem> svc() {
        return service;
    }
}
