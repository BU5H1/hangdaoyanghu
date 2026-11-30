package com.jsshyh.maintenance.module.tele.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.tele.entity.HbWorkOrder;
import com.jsshyh.maintenance.module.tele.service.HbWorkOrderService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标动态管理
 */
@RestController
@RequestMapping("/api/tele/work-order")
public class HbWorkOrderController extends BaseCrudController<HbWorkOrder> {

    private final HbWorkOrderService service;

    public HbWorkOrderController(HbWorkOrderService service) {
        this.service = service;
    }

    @Override
    protected IService<HbWorkOrder> svc() {
        return service;
    }
}
