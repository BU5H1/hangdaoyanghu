package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobMessageReceiver;
import com.jsshyh.maintenance.module.mob.service.MobMessageReceiverService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 消息接收
 */
@RestController
@RequestMapping("/api/mob/message-receiver")
public class MobMessageReceiverController extends BaseCrudController<MobMessageReceiver> {

    private final MobMessageReceiverService service;

    public MobMessageReceiverController(MobMessageReceiverService service) {
        this.service = service;
    }

    @Override
    protected IService<MobMessageReceiver> svc() {
        return service;
    }
}
