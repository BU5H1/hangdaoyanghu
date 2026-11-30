package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysDept;
import com.jsshyh.maintenance.module.sys.service.SysDeptService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 单位/行政区划
 */
@RestController
@RequestMapping("/api/sys/dept")
public class SysDeptController extends BaseCrudController<SysDept> {

    private final SysDeptService service;

    public SysDeptController(SysDeptService service) {
        this.service = service;
    }

    @Override
    protected IService<SysDept> svc() {
        return service;
    }
}
