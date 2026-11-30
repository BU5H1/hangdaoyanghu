package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilMultisource;
import com.jsshyh.maintenance.module.sil.service.SilMultisourceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 多源测量数据汇聚
 */
@RestController
@RequestMapping("/api/sil/multisource")
public class SilMultisourceController extends BaseCrudController<SilMultisource> {

    private final SilMultisourceService service;

    public SilMultisourceController(SilMultisourceService service) {
        this.service = service;
    }

    @Override
    protected IService<SilMultisource> svc() {
        return service;
    }
}
