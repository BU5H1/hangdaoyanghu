package com.jsshyh.maintenance.module.intg.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.intg.entity.IntInterface;
import com.jsshyh.maintenance.module.intg.service.IntInterfaceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 接口定义
 */
@RestController
@RequestMapping("/api/intg/interface")
public class IntInterfaceController extends BaseCrudController<IntInterface> {

    private final IntInterfaceService service;

    public IntInterfaceController(IntInterfaceService service) {
        this.service = service;
    }

    @Override
    protected IService<IntInterface> svc() {
        return service;
    }
}
