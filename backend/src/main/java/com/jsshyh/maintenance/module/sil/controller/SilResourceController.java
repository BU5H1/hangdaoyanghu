package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilResource;
import com.jsshyh.maintenance.module.sil.service.SilResourceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护资源配置建议
 */
@RestController
@RequestMapping("/api/sil/resource")
public class SilResourceController extends BaseCrudController<SilResource> {

    private final SilResourceService service;

    public SilResourceController(SilResourceService service) {
        this.service = service;
    }

    @Override
    protected IService<SilResource> svc() {
        return service;
    }
}
