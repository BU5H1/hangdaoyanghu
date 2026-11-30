package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatBatch;
import com.jsshyh.maintenance.module.mat.service.MatBatchService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资批次
 */
@RestController
@RequestMapping("/api/mat/batch")
public class MatBatchController extends BaseCrudController<MatBatch> {

    private final MatBatchService service;

    public MatBatchController(MatBatchService service) {
        this.service = service;
    }

    @Override
    protected IService<MatBatch> svc() {
        return service;
    }
}
