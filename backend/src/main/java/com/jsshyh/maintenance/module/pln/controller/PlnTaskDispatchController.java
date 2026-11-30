package com.jsshyh.maintenance.module.pln.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pln.entity.PlnTaskDispatch;
import com.jsshyh.maintenance.module.pln.service.PlnTaskDispatchService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 任务指派执行
 */
@RestController
@RequestMapping("/api/pln/task-dispatch")
public class PlnTaskDispatchController extends BaseCrudController<PlnTaskDispatch> {

    private final PlnTaskDispatchService service;

    public PlnTaskDispatchController(PlnTaskDispatchService service) {
        this.service = service;
    }

    @Override
    protected IService<PlnTaskDispatch> svc() {
        return service;
    }
}
