package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizServiceArea;
import com.jsshyh.maintenance.module.base.service.BizServiceAreaService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 水上服务区
 */
@RestController
@RequestMapping("/api/base/service-area")
public class BizServiceAreaController extends BaseCrudController<BizServiceArea> {

    private final BizServiceAreaService service;

    public BizServiceAreaController(BizServiceAreaService service) {
        this.service = service;
    }

    @Override
    protected IService<BizServiceArea> svc() {
        return service;
    }
}
