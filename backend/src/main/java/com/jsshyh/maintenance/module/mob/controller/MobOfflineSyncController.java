package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobOfflineSync;
import com.jsshyh.maintenance.module.mob.service.MobOfflineSyncService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 离线同步日志
 */
@RestController
@RequestMapping("/api/mob/offline-sync")
public class MobOfflineSyncController extends BaseCrudController<MobOfflineSync> {

    private final MobOfflineSyncService service;

    public MobOfflineSyncController(MobOfflineSyncService service) {
        this.service = service;
    }

    @Override
    protected IService<MobOfflineSync> svc() {
        return service;
    }
}
