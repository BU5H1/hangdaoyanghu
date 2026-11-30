package com.jsshyh.maintenance.module.pln.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pln.entity.PlnProgress;
import com.jsshyh.maintenance.module.pln.service.PlnProgressService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护工程进度
 */
@RestController
@RequestMapping("/api/pln/progress")
public class PlnProgressController extends BaseCrudController<PlnProgress> {

    private final PlnProgressService service;

    public PlnProgressController(PlnProgressService service) {
        this.service = service;
    }

    @Override
    protected IService<PlnProgress> svc() {
        return service;
    }
}
