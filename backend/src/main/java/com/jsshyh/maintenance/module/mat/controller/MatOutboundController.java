package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatOutbound;
import com.jsshyh.maintenance.module.mat.service.MatOutboundService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资出库单
 */
@RestController
@RequestMapping("/api/mat/outbound")
public class MatOutboundController extends BaseCrudController<MatOutbound> {

    private final MatOutboundService service;

    public MatOutboundController(MatOutboundService service) {
        this.service = service;
    }

    @Override
    protected IService<MatOutbound> svc() {
        return service;
    }
}
