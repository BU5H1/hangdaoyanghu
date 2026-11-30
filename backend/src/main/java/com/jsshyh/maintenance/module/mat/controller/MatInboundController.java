package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatInbound;
import com.jsshyh.maintenance.module.mat.service.MatInboundService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资入库单
 */
@RestController
@RequestMapping("/api/mat/inbound")
public class MatInboundController extends BaseCrudController<MatInbound> {

    private final MatInboundService service;

    public MatInboundController(MatInboundService service) {
        this.service = service;
    }

    @Override
    protected IService<MatInbound> svc() {
        return service;
    }
}
