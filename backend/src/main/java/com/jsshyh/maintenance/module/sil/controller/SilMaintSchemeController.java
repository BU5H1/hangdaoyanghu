package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilMaintScheme;
import com.jsshyh.maintenance.module.sil.service.SilMaintSchemeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护方案建议
 */
@RestController
@RequestMapping("/api/sil/maint-scheme")
public class SilMaintSchemeController extends BaseCrudController<SilMaintScheme> {

    private final SilMaintSchemeService service;

    public SilMaintSchemeController(SilMaintSchemeService service) {
        this.service = service;
    }

    @Override
    protected IService<SilMaintScheme> svc() {
        return service;
    }
}
