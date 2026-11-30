package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizAnchorage;
import com.jsshyh.maintenance.module.base.service.BizAnchorageService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 锚地信息
 */
@RestController
@RequestMapping("/api/base/anchorage")
public class BizAnchorageController extends BaseCrudController<BizAnchorage> {

    private final BizAnchorageService service;

    public BizAnchorageController(BizAnchorageService service) {
        this.service = service;
    }

    @Override
    protected IService<BizAnchorage> svc() {
        return service;
    }
}
