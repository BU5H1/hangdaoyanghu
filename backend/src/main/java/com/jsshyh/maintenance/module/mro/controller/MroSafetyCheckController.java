package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroSafetyCheck;
import com.jsshyh.maintenance.module.mro.service.MroSafetyCheckService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 安全检查单
 */
@RestController
@RequestMapping("/api/mro/safety-check")
public class MroSafetyCheckController extends BaseCrudController<MroSafetyCheck> {

    private final MroSafetyCheckService service;

    public MroSafetyCheckController(MroSafetyCheckService service) {
        this.service = service;
    }

    @Override
    protected IService<MroSafetyCheck> svc() {
        return service;
    }
}
