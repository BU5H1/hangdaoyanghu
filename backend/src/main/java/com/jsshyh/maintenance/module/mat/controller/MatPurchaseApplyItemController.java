package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatPurchaseApplyItem;
import com.jsshyh.maintenance.module.mat.service.MatPurchaseApplyItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 采购申请明细
 */
@RestController
@RequestMapping("/api/mat/purchase-apply-item")
public class MatPurchaseApplyItemController extends BaseCrudController<MatPurchaseApplyItem> {

    private final MatPurchaseApplyItemService service;

    public MatPurchaseApplyItemController(MatPurchaseApplyItemService service) {
        this.service = service;
    }

    @Override
    protected IService<MatPurchaseApplyItem> svc() {
        return service;
    }
}
