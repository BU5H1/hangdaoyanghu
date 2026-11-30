package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubPushLog;
import com.jsshyh.maintenance.module.pub.service.PubPushLogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 渠道推送日志
 */
@RestController
@RequestMapping("/api/pub/push-log")
public class PubPushLogController extends BaseCrudController<PubPushLog> {

    private final PubPushLogService service;

    public PubPushLogController(PubPushLogService service) {
        this.service = service;
    }

    @Override
    protected IService<PubPushLog> svc() {
        return service;
    }
}
