package com.jsshyh.maintenance.module.em.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.em.entity.EmSpare;
import com.jsshyh.maintenance.module.em.service.EmSpareService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 备品库存
 */
@RestController
@RequestMapping("/api/em/spare")
public class EmSpareController extends BaseCrudController<EmSpare> {

    private final EmSpareService service;

    public EmSpareController(EmSpareService service) {
        this.service = service;
    }

    @Override
    protected IService<EmSpare> svc() {
        return service;
    }
}
