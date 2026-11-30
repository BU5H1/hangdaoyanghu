package com.jsshyh.maintenance.module.spec.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.spec.entity.SpecProjectMonth;
import com.jsshyh.maintenance.module.spec.service.SpecProjectMonthService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 项目月度进展
 */
@RestController
@RequestMapping("/api/spec/project-month")
public class SpecProjectMonthController extends BaseCrudController<SpecProjectMonth> {

    private final SpecProjectMonthService service;

    public SpecProjectMonthController(SpecProjectMonthService service) {
        this.service = service;
    }

    @Override
    protected IService<SpecProjectMonth> svc() {
        return service;
    }
}
