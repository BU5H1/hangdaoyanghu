package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatInstance;
import com.jsshyh.maintenance.module.mat.service.MatInstanceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资实例身份码
 */
@RestController
@RequestMapping("/api/mat/instance")
public class MatInstanceController extends BaseCrudController<MatInstance> {

    private final MatInstanceService service;

    public MatInstanceController(MatInstanceService service) {
        this.service = service;
    }

    @Override
    protected IService<MatInstance> svc() {
        return service;
    }
}
