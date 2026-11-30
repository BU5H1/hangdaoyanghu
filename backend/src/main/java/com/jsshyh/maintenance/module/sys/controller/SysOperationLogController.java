package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysOperationLog;
import com.jsshyh.maintenance.module.sys.service.SysOperationLogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 操作审计日志
 */
@RestController
@RequestMapping("/api/sys/operation-log")
public class SysOperationLogController extends BaseCrudController<SysOperationLog> {

    private final SysOperationLogService service;

    public SysOperationLogController(SysOperationLogService service) {
        this.service = service;
    }

    @Override
    protected IService<SysOperationLog> svc() {
        return service;
    }
}
