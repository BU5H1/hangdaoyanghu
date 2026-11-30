package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatInventoryCheckItem;
import com.jsshyh.maintenance.module.mat.service.MatInventoryCheckItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 盘点明细
 */
@RestController
@RequestMapping("/api/mat/inventory-check-item")
public class MatInventoryCheckItemController extends BaseCrudController<MatInventoryCheckItem> {

    private final MatInventoryCheckItemService service;

    public MatInventoryCheckItemController(MatInventoryCheckItemService service) {
        this.service = service;
    }

    @Override
    protected IService<MatInventoryCheckItem> svc() {
        return service;
    }
}
