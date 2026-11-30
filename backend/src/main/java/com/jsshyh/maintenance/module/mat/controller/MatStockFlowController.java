package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatStockFlow;
import com.jsshyh.maintenance.module.mat.service.MatStockFlowService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 库存流水
 */
@RestController
@RequestMapping("/api/mat/stock-flow")
public class MatStockFlowController extends BaseCrudController<MatStockFlow> {

    private final MatStockFlowService service;

    public MatStockFlowController(MatStockFlowService service) {
        this.service = service;
    }

    @Override
    protected IService<MatStockFlow> svc() {
        return service;
    }
}
