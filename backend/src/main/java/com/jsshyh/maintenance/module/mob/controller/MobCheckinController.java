package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobCheckin;
import com.jsshyh.maintenance.module.mob.service.MobCheckinService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 移动端打卡
 */
@RestController
@RequestMapping("/api/mob/checkin")
public class MobCheckinController extends BaseCrudController<MobCheckin> {

    private final MobCheckinService service;

    public MobCheckinController(MobCheckinService service) {
        this.service = service;
    }

    @Override
    protected IService<MobCheckin> svc() {
        return service;
    }
}
