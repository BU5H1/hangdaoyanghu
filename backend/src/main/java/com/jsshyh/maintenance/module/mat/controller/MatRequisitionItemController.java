package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatRequisitionItem;
import com.jsshyh.maintenance.module.mat.service.MatRequisitionItemService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 领用申请明细
 */
@RestController
@RequestMapping("/api/mat/requisition-item")
public class MatRequisitionItemController extends BaseCrudController<MatRequisitionItem> {

    private final MatRequisitionItemService service;

    public MatRequisitionItemController(MatRequisitionItemService service) {
        this.service = service;
    }

    @Override
    protected IService<MatRequisitionItem> svc() {
        return service;
    }
}
