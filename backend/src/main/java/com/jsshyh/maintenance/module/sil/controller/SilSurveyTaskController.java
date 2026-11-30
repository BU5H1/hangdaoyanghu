package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilSurveyTask;
import com.jsshyh.maintenance.module.sil.service.SilSurveyTaskService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 水文测量任务
 */
@RestController
@RequestMapping("/api/sil/survey-task")
public class SilSurveyTaskController extends BaseCrudController<SilSurveyTask> {

    private final SilSurveyTaskService service;

    public SilSurveyTaskController(SilSurveyTaskService service) {
        this.service = service;
    }

    @Override
    protected IService<SilSurveyTask> svc() {
        return service;
    }
}
