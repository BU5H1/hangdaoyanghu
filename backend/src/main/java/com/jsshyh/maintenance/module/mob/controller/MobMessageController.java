package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobMessage;
import com.jsshyh.maintenance.module.mob.service.MobMessageService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 消息中心
 */
@RestController
@RequestMapping("/api/mob/message")
public class MobMessageController extends BaseCrudController<MobMessage> {

    private final MobMessageService service;

    public MobMessageController(MobMessageService service) {
        this.service = service;
    }

    @Override
    protected IService<MobMessage> svc() {
        return service;
    }
}
