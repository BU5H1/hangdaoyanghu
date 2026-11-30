package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubRelease;
import com.jsshyh.maintenance.module.pub.service.PubReleaseService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度发布记录
 */
@RestController
@RequestMapping("/api/pub/release")
public class PubReleaseController extends BaseCrudController<PubRelease> {

    private final PubReleaseService service;

    public PubReleaseController(PubReleaseService service) {
        this.service = service;
    }

    @Override
    protected IService<PubRelease> svc() {
        return service;
    }
}
