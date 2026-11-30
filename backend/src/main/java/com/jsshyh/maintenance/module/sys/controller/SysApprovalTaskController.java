package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysApprovalTask;
import com.jsshyh.maintenance.module.sys.service.SysApprovalTaskService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 审批节点任务
 */
@RestController
@RequestMapping("/api/sys/approval-task")
public class SysApprovalTaskController extends BaseCrudController<SysApprovalTask> {

    private final SysApprovalTaskService service;

    public SysApprovalTaskController(SysApprovalTaskService service) {
        this.service = service;
    }

    @Override
    protected IService<SysApprovalTask> svc() {
        return service;
    }
}
