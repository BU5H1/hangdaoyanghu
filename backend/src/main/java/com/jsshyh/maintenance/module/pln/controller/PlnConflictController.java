package com.jsshyh.maintenance.module.pln.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pln.entity.PlnConflict;
import com.jsshyh.maintenance.module.pln.service.PlnConflictService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 计划冲突检测
 */
@RestController
@RequestMapping("/api/pln/conflict")
public class PlnConflictController extends BaseCrudController<PlnConflict> {

    private final PlnConflictService service;

    public PlnConflictController(PlnConflictService service) {
        this.service = service;
    }

    @Override
    protected IService<PlnConflict> svc() {
        return service;
    }
}
