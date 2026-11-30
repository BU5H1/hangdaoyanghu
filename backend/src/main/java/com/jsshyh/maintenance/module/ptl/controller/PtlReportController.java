package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlReport;
import com.jsshyh.maintenance.module.ptl.service.PtlReportService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查报告
 */
@RestController
@RequestMapping("/api/ptl/report")
public class PtlReportController extends BaseCrudController<PtlReport> {

    private final PtlReportService service;

    public PtlReportController(PtlReportService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlReport> svc() {
        return service;
    }
}
