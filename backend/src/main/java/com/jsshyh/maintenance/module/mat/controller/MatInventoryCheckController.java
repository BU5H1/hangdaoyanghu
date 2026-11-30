package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatInventoryCheck;
import com.jsshyh.maintenance.module.mat.service.MatInventoryCheckService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 库存盘点单
 */
@RestController
@RequestMapping("/api/mat/inventory-check")
public class MatInventoryCheckController extends BaseCrudController<MatInventoryCheck> {

    private final MatInventoryCheckService service;

    public MatInventoryCheckController(MatInventoryCheckService service) {
        this.service = service;
    }

    @Override
    protected IService<MatInventoryCheck> svc() {
        return service;
    }
}
