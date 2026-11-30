package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizChannel;
import com.jsshyh.maintenance.module.base.service.BizChannelService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道信息
 */
@RestController
@RequestMapping("/api/base/channel")
public class BizChannelController extends BaseCrudController<BizChannel> {

    private final BizChannelService service;

    public BizChannelController(BizChannelService service) {
        this.service = service;
    }

    @Override
    protected IService<BizChannel> svc() {
        return service;
    }
}
