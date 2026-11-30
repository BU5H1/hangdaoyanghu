package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlIssue;
import com.jsshyh.maintenance.module.ptl.service.PtlIssueService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查问题事件
 */
@RestController
@RequestMapping("/api/ptl/issue")
public class PtlIssueController extends BaseCrudController<PtlIssue> {

    private final PtlIssueService service;

    public PtlIssueController(PtlIssueService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlIssue> svc() {
        return service;
    }
}
