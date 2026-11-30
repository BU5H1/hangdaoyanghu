package com.jsshyh.maintenance.module.report.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.report.entity.ReportCustom;
import com.jsshyh.maintenance.module.report.service.ReportCustomService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 自定义报表
 */
@RestController
@RequestMapping("/api/report/custom")
public class ReportCustomController extends BaseCrudController<ReportCustom> {

    private final ReportCustomService service;

    public ReportCustomController(ReportCustomService service) {
        this.service = service;
    }

    @Override
    protected IService<ReportCustom> svc() {
        return service;
    }
}
