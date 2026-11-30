package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubEditLog;
import com.jsshyh.maintenance.module.pub.service.PubEditLogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度数据编辑日志
 */
@RestController
@RequestMapping("/api/pub/edit-log")
public class PubEditLogController extends BaseCrudController<PubEditLog> {

    private final PubEditLogService service;

    public PubEditLogController(PubEditLogService service) {
        this.service = service;
    }

    @Override
    protected IService<PubEditLog> svc() {
        return service;
    }
}
