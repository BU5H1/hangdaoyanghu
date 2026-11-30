package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysApprovalFlow;
import com.jsshyh.maintenance.module.sys.service.SysApprovalFlowService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 审批流程定义
 */
@RestController
@RequestMapping("/api/sys/approval-flow")
public class SysApprovalFlowController extends BaseCrudController<SysApprovalFlow> {

    private final SysApprovalFlowService service;

    public SysApprovalFlowController(SysApprovalFlowService service) {
        this.service = service;
    }

    @Override
    protected IService<SysApprovalFlow> svc() {
        return service;
    }
}
