package com.jsshyh.maintenance.module.intg.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.intg.entity.IntSyncLog;
import com.jsshyh.maintenance.module.intg.service.IntSyncLogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 数据交换日志
 */
@RestController
@RequestMapping("/api/intg/sync-log")
public class IntSyncLogController extends BaseCrudController<IntSyncLog> {

    private final IntSyncLogService service;

    public IntSyncLogController(IntSyncLogService service) {
        this.service = service;
    }

    @Override
    protected IService<IntSyncLog> svc() {
        return service;
    }
}
