package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilTyphoon;
import com.jsshyh.maintenance.module.sil.service.SilTyphoonService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 台风后淤积评估
 */
@RestController
@RequestMapping("/api/sil/typhoon")
public class SilTyphoonController extends BaseCrudController<SilTyphoon> {

    private final SilTyphoonService service;

    public SilTyphoonController(SilTyphoonService service) {
        this.service = service;
    }

    @Override
    protected IService<SilTyphoon> svc() {
        return service;
    }
}
