package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizLockArea;
import com.jsshyh.maintenance.module.base.service.BizLockAreaService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船闸管理区
 */
@RestController
@RequestMapping("/api/base/lock-area")
public class BizLockAreaController extends BaseCrudController<BizLockArea> {

    private final BizLockAreaService service;

    public BizLockAreaController(BizLockAreaService service) {
        this.service = service;
    }

    @Override
    protected IService<BizLockArea> svc() {
        return service;
    }
}
