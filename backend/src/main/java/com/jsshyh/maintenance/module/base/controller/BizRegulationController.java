package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizRegulation;
import com.jsshyh.maintenance.module.base.service.BizRegulationService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 整治建筑物
 */
@RestController
@RequestMapping("/api/base/regulation")
public class BizRegulationController extends BaseCrudController<BizRegulation> {

    private final BizRegulationService service;

    public BizRegulationController(BizRegulationService service) {
        this.service = service;
    }

    @Override
    protected IService<BizRegulation> svc() {
        return service;
    }
}
