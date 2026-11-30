package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanBudget;
import com.jsshyh.maintenance.module.plan.service.PlanBudgetService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 例行资金预算
 */
@RestController
@RequestMapping("/api/plan/budget")
public class PlanBudgetController extends BaseCrudController<PlanBudget> {

    private final PlanBudgetService service;

    public PlanBudgetController(PlanBudgetService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanBudget> svc() {
        return service;
    }
}
