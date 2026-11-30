package com.jsshyh.maintenance.module.routine.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.routine.entity.PatrolTask;
import com.jsshyh.maintenance.module.routine.service.PatrolTaskService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查任务
 */
@RestController
@RequestMapping("/api/routine/patrol-task")
public class PatrolTaskController extends BaseCrudController<PatrolTask> {

    private final PatrolTaskService service;

    public PatrolTaskController(PatrolTaskService service) {
        this.service = service;
    }

    @Override
    protected IService<PatrolTask> svc() {
        return service;
    }
}
