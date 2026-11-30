package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroTechStatusEval;
import com.jsshyh.maintenance.module.mro.service.MroTechStatusEvalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 技术状态评估
 */
@RestController
@RequestMapping("/api/mro/tech-status-eval")
public class MroTechStatusEvalController extends BaseCrudController<MroTechStatusEval> {

    private final MroTechStatusEvalService service;

    public MroTechStatusEvalController(MroTechStatusEvalService service) {
        this.service = service;
    }

    @Override
    protected IService<MroTechStatusEval> svc() {
        return service;
    }
}
