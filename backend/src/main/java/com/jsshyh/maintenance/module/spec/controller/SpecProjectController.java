package com.jsshyh.maintenance.module.spec.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.spec.entity.SpecProject;
import com.jsshyh.maintenance.module.spec.service.SpecProjectService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 专项养护项目
 */
@RestController
@RequestMapping("/api/spec/project")
public class SpecProjectController extends BaseCrudController<SpecProject> {

    private final SpecProjectService service;

    public SpecProjectController(SpecProjectService service) {
        this.service = service;
    }

    @Override
    protected IService<SpecProject> svc() {
        return service;
    }
}
