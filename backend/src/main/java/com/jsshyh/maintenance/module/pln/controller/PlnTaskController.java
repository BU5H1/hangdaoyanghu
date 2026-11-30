package com.jsshyh.maintenance.module.pln.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pln.entity.PlnTask;
import com.jsshyh.maintenance.module.pln.service.PlnTaskService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护生产任务
 */
@RestController
@RequestMapping("/api/pln/task")
public class PlnTaskController extends BaseCrudController<PlnTask> {

    private final PlnTaskService service;

    public PlnTaskController(PlnTaskService service) {
        this.service = service;
    }

    @Override
    protected IService<PlnTask> svc() {
        return service;
    }
}
