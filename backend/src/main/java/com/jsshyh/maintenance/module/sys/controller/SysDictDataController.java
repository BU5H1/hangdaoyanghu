package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysDictData;
import com.jsshyh.maintenance.module.sys.service.SysDictDataService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 字典数据
 */
@RestController
@RequestMapping("/api/sys/dict/data")
public class SysDictDataController extends BaseCrudController<SysDictData> {

    private final SysDictDataService service;

    public SysDictDataController(SysDictDataService service) {
        this.service = service;
    }

    @Override
    protected IService<SysDictData> svc() {
        return service;
    }
}
