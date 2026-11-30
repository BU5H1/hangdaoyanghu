package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatRequisition;
import com.jsshyh.maintenance.module.mat.service.MatRequisitionService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 领用申请单
 */
@RestController
@RequestMapping("/api/mat/requisition")
public class MatRequisitionController extends BaseCrudController<MatRequisition> {

    private final MatRequisitionService service;

    public MatRequisitionController(MatRequisitionService service) {
        this.service = service;
    }

    @Override
    protected IService<MatRequisition> svc() {
        return service;
    }
}
