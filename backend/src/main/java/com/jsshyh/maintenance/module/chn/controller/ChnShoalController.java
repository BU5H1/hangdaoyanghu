package com.jsshyh.maintenance.module.chn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.chn.entity.ChnShoal;
import com.jsshyh.maintenance.module.chn.service.ChnShoalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 浅点
 */
@RestController
@RequestMapping("/api/chn/shoal")
public class ChnShoalController extends BaseCrudController<ChnShoal> {

    private final ChnShoalService service;

    public ChnShoalController(ChnShoalService service) {
        this.service = service;
    }

    @Override
    protected IService<ChnShoal> svc() {
        return service;
    }
}
