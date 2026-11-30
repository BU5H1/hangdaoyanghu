package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptInstance;
import com.jsshyh.maintenance.module.rpt.service.RptInstanceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 报实例
 */
@RestController
@RequestMapping("/api/rpt/instance")
public class RptInstanceController extends BaseCrudController<RptInstance> {

    private final RptInstanceService service;

    public RptInstanceController(RptInstanceService service) {
        this.service = service;
    }

    @Override
    protected IService<RptInstance> svc() {
        return service;
    }
}
