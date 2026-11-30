package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanProjectLibItem;
import com.jsshyh.maintenance.module.plan.service.PlanProjectLibItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 项目库明细
 */
@RestController
@RequestMapping("/api/plan/project-lib-item")
public class PlanProjectLibItemController extends BaseCrudController<PlanProjectLibItem> {

    private final PlanProjectLibItemService service;

    public PlanProjectLibItemController(PlanProjectLibItemService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanProjectLibItem> svc() {
        return service;
    }
}
