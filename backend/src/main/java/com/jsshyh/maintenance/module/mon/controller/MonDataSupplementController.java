package com.jsshyh.maintenance.module.mon.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mon.entity.MonDataSupplement;
import com.jsshyh.maintenance.module.mon.service.MonDataSupplementService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 监测数据补录
 */
@RestController
@RequestMapping("/api/mon/data-supplement")
public class MonDataSupplementController extends BaseCrudController<MonDataSupplement> {

    private final MonDataSupplementService service;

    public MonDataSupplementController(MonDataSupplementService service) {
        this.service = service;
    }

    @Override
    protected IService<MonDataSupplement> svc() {
        return service;
    }
}
