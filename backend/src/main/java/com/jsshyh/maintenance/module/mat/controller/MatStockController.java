package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatStock;
import com.jsshyh.maintenance.module.mat.service.MatStockService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 库存台账
 */
@RestController
@RequestMapping("/api/mat/stock")
public class MatStockController extends BaseCrudController<MatStock> {

    private final MatStockService service;

    public MatStockController(MatStockService service) {
        this.service = service;
    }

    @Override
    protected IService<MatStock> svc() {
        return service;
    }
}
