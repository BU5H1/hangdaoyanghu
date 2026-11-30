package com.jsshyh.maintenance.module.tele.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.tele.entity.HbOffline;
import com.jsshyh.maintenance.module.tele.service.HbOfflineService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 离线航标处理
 */
@RestController
@RequestMapping("/api/tele/offline")
public class HbOfflineController extends BaseCrudController<HbOffline> {

    private final HbOfflineService service;

    public HbOfflineController(HbOfflineService service) {
        this.service = service;
    }

    @Override
    protected IService<HbOffline> svc() {
        return service;
    }
}
