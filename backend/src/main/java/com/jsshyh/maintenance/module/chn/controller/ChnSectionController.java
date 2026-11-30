package com.jsshyh.maintenance.module.chn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.chn.entity.ChnSection;
import com.jsshyh.maintenance.module.chn.service.ChnSectionService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航道断面
 */
@RestController
@RequestMapping("/api/chn/section")
public class ChnSectionController extends BaseCrudController<ChnSection> {

    private final ChnSectionService service;

    public ChnSectionController(ChnSectionService service) {
        this.service = service;
    }

    @Override
    protected IService<ChnSection> svc() {
        return service;
    }
}
