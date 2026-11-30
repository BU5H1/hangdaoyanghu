package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubChannel;
import com.jsshyh.maintenance.module.pub.service.PubChannelService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 发布渠道配置
 */
@RestController
@RequestMapping("/api/pub/channel")
public class PubChannelController extends BaseCrudController<PubChannel> {

    private final PubChannelService service;

    public PubChannelController(PubChannelService service) {
        this.service = service;
    }

    @Override
    protected IService<PubChannel> svc() {
        return service;
    }
}
