package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatRequisitionAudit;
import com.jsshyh.maintenance.module.mat.service.MatRequisitionAuditService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 领用审核留痕
 */
@RestController
@RequestMapping("/api/mat/requisition-audit")
public class MatRequisitionAuditController extends BaseCrudController<MatRequisitionAudit> {

    private final MatRequisitionAuditService service;

    public MatRequisitionAuditController(MatRequisitionAuditService service) {
        this.service = service;
    }

    @Override
    protected IService<MatRequisitionAudit> svc() {
        return service;
    }
}
