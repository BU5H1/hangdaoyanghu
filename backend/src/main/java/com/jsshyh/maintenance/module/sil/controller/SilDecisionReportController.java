package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDecisionReport;
import com.jsshyh.maintenance.module.sil.service.SilDecisionReportService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 回淤决策成果
 */
@RestController
@RequestMapping("/api/sil/decision-report")
public class SilDecisionReportController extends BaseCrudController<SilDecisionReport> {

    private final SilDecisionReportService service;

    public SilDecisionReportController(SilDecisionReportService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDecisionReport> svc() {
        return service;
    }
}
