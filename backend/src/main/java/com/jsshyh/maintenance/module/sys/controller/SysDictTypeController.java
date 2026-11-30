package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysDictType;
import com.jsshyh.maintenance.module.sys.service.SysDictTypeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 字典类型
 */
@RestController
@RequestMapping("/api/sys/dict/type")
public class SysDictTypeController extends BaseCrudController<SysDictType> {

    private final SysDictTypeService service;

    public SysDictTypeController(SysDictTypeService service) {
        this.service = service;
    }

    @Override
    protected IService<SysDictType> svc() {
        return service;
    }
}
