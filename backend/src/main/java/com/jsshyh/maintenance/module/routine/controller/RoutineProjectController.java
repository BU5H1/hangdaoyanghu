package com.jsshyh.maintenance.module.routine.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.routine.entity.RoutineProject;
import com.jsshyh.maintenance.module.routine.service.RoutineProjectService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 例行养护项目
 */
@RestController
@RequestMapping("/api/routine/project")
public class RoutineProjectController extends BaseCrudController<RoutineProject> {

    private final RoutineProjectService service;

    public RoutineProjectController(RoutineProjectService service) {
        this.service = service;
    }

    @Override
    protected IService<RoutineProject> svc() {
        return service;
    }
}
