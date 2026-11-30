package com.jsshyh.maintenance.module.mob.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mob.entity.MobVoice;
import com.jsshyh.maintenance.module.mob.service.MobVoiceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 语音记录
 */
@RestController
@RequestMapping("/api/mob/voice")
public class MobVoiceController extends BaseCrudController<MobVoice> {

    private final MobVoiceService service;

    public MobVoiceController(MobVoiceService service) {
        this.service = service;
    }

    @Override
    protected IService<MobVoice> svc() {
        return service;
    }
}
