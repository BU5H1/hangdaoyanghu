package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroDredgeEfficiency;
import com.jsshyh.maintenance.module.mro.service.MroDredgeEfficiencyService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 挖泥作业统计
 */
@RestController
@RequestMapping("/api/mro/dredge-efficiency")
public class MroDredgeEfficiencyController extends BaseCrudController<MroDredgeEfficiency> {

    private final MroDredgeEfficiencyService service;

    public MroDredgeEfficiencyController(MroDredgeEfficiencyService service) {
        this.service = service;
    }

    @Override
    protected IService<MroDredgeEfficiency> svc() {
        return service;
    }
}
