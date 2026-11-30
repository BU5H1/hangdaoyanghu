package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatPurchaseApply;
import com.jsshyh.maintenance.module.mat.service.MatPurchaseApplyService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 采购申请单
 */
@RestController
@RequestMapping("/api/mat/purchase-apply")
public class MatPurchaseApplyController extends BaseCrudController<MatPurchaseApply> {

    private final MatPurchaseApplyService service;

    public MatPurchaseApplyController(MatPurchaseApplyService service) {
        this.service = service;
    }

    @Override
    protected IService<MatPurchaseApply> svc() {
        return service;
    }
}
