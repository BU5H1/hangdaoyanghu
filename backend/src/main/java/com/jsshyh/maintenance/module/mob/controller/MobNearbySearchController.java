package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobNearbySearch;
import com.jsshyh.maintenance.module.mob.service.MobNearbySearchService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 周边设施检索
 */
@RestController
@RequestMapping("/api/mob/nearby-search")
public class MobNearbySearchController extends BaseCrudController<MobNearbySearch> {

    private final MobNearbySearchService service;

    public MobNearbySearchController(MobNearbySearchService service) {
        this.service = service;
    }

    @Override
    protected IService<MobNearbySearch> svc() {
        return service;
    }
}
