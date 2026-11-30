package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptEvaluation;
import com.jsshyh.maintenance.module.rpt.service.RptEvaluationService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 计划执行考评
 */
@RestController
@RequestMapping("/api/rpt/evaluation")
public class RptEvaluationController extends BaseCrudController<RptEvaluation> {

    private final RptEvaluationService service;

    public RptEvaluationController(RptEvaluationService service) {
        this.service = service;
    }

    @Override
    protected IService<RptEvaluation> svc() {
        return service;
    }
}
