package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatAlert;
import com.jsshyh.maintenance.module.mat.service.MatAlertService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 库存预警记录
 */
@RestController
@RequestMapping("/api/mat/alert")
public class MatAlertController extends BaseCrudController<MatAlert> {

    private final MatAlertService service;

    public MatAlertController(MatAlertService service) {
        this.service = service;
    }

    @Override
    protected IService<MatAlert> svc() {
        return service;
    }
}
