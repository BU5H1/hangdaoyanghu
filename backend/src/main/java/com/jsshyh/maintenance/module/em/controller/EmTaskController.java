package com.jsshyh.maintenance.module.em.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.em.entity.EmTask;
import com.jsshyh.maintenance.module.em.service.EmTaskService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 应急任务
 */
@RestController
@RequestMapping("/api/em/task")
public class EmTaskController extends BaseCrudController<EmTask> {

    private final EmTaskService service;

    public EmTaskController(EmTaskService service) {
        this.service = service;
    }

    @Override
    protected IService<EmTask> svc() {
        return service;
    }
}
