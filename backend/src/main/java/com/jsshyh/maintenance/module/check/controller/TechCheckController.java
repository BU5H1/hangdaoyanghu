package com.jsshyh.maintenance.module.check.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.check.entity.TechCheck;
import com.jsshyh.maintenance.module.check.service.TechCheckService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护技术核查
 */
@RestController
@RequestMapping("/api/check/record")
public class TechCheckController extends BaseCrudController<TechCheck> {

    private final TechCheckService service;

    public TechCheckController(TechCheckService service) {
        this.service = service;
    }

    @Override
    protected IService<TechCheck> svc() {
        return service;
    }
}
