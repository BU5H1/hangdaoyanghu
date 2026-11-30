package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroFault;
import com.jsshyh.maintenance.module.mro.service.MroFaultService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 故障记录
 */
@RestController
@RequestMapping("/api/mro/fault")
public class MroFaultController extends BaseCrudController<MroFault> {

    private final MroFaultService service;

    public MroFaultController(MroFaultService service) {
        this.service = service;
    }

    @Override
    protected IService<MroFault> svc() {
        return service;
    }
}
