package com.jsshyh.maintenance.module.tele.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.tele.entity.HbOpLog;
import com.jsshyh.maintenance.module.tele.service.HbOpLogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 运行统计
 */
@RestController
@RequestMapping("/api/tele/op-log")
public class HbOpLogController extends BaseCrudController<HbOpLog> {

    private final HbOpLogService service;

    public HbOpLogController(HbOpLogService service) {
        this.service = service;
    }

    @Override
    protected IService<HbOpLog> svc() {
        return service;
    }
}
