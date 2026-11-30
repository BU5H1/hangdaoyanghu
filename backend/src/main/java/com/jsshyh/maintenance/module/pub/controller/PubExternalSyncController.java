package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubExternalSync;
import com.jsshyh.maintenance.module.pub.service.PubExternalSyncService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 外部平台汇聚
 */
@RestController
@RequestMapping("/api/pub/external-sync")
public class PubExternalSyncController extends BaseCrudController<PubExternalSync> {

    private final PubExternalSyncService service;

    public PubExternalSyncController(PubExternalSyncService service) {
        this.service = service;
    }

    @Override
    protected IService<PubExternalSync> svc() {
        return service;
    }
}
