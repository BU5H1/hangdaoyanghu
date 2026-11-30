package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysApprovalInstance;
import com.jsshyh.maintenance.module.sys.service.SysApprovalInstanceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 审批实例
 */
@RestController
@RequestMapping("/api/sys/approval-instance")
public class SysApprovalInstanceController extends BaseCrudController<SysApprovalInstance> {

    private final SysApprovalInstanceService service;

    public SysApprovalInstanceController(SysApprovalInstanceService service) {
        this.service = service;
    }

    @Override
    protected IService<SysApprovalInstance> svc() {
        return service;
    }
}
