package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlIssueKb;
import com.jsshyh.maintenance.module.ptl.service.PtlIssueKbService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查问题库
 */
@RestController
@RequestMapping("/api/ptl/issue-kb")
public class PtlIssueKbController extends BaseCrudController<PtlIssueKb> {

    private final PtlIssueKbService service;

    public PtlIssueKbController(PtlIssueKbService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlIssueKb> svc() {
        return service;
    }
}
