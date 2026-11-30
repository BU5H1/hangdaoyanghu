package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroMaintItem;
import com.jsshyh.maintenance.module.mro.service.MroMaintItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 维保项目配置
 */
@RestController
@RequestMapping("/api/mro/maint-item")
public class MroMaintItemController extends BaseCrudController<MroMaintItem> {

    private final MroMaintItemService service;

    public MroMaintItemController(MroMaintItemService service) {
        this.service = service;
    }

    @Override
    protected IService<MroMaintItem> svc() {
        return service;
    }
}
