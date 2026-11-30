package com.jsshyh.maintenance.module.plan.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.plan.entity.PlanFile;
import com.jsshyh.maintenance.module.plan.service.PlanFileService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 计划文件
 */
@RestController
@RequestMapping("/api/plan/file")
public class PlanFileController extends BaseCrudController<PlanFile> {

    private final PlanFileService service;

    public PlanFileController(PlanFileService service) {
        this.service = service;
    }

    @Override
    protected IService<PlanFile> svc() {
        return service;
    }
}
