package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroSafetyCheckItem;
import com.jsshyh.maintenance.module.mro.service.MroSafetyCheckItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 安全检查项
 */
@RestController
@RequestMapping("/api/mro/safety-check-item")
public class MroSafetyCheckItemController extends BaseCrudController<MroSafetyCheckItem> {

    private final MroSafetyCheckItemService service;

    public MroSafetyCheckItemController(MroSafetyCheckItemService service) {
        this.service = service;
    }

    @Override
    protected IService<MroSafetyCheckItem> svc() {
        return service;
    }
}
