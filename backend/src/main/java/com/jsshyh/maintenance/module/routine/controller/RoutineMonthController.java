package com.jsshyh.maintenance.module.routine.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.routine.entity.RoutineMonth;
import com.jsshyh.maintenance.module.routine.service.RoutineMonthService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 例行月度进展
 */
@RestController
@RequestMapping("/api/routine/month")
public class RoutineMonthController extends BaseCrudController<RoutineMonth> {

    private final RoutineMonthService service;

    public RoutineMonthController(RoutineMonthService service) {
        this.service = service;
    }

    @Override
    protected IService<RoutineMonth> svc() {
        return service;
    }
}
