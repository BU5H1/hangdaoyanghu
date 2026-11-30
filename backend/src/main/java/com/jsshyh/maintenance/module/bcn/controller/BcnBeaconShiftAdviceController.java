package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnBeaconShiftAdvice;
import com.jsshyh.maintenance.module.bcn.service.BcnBeaconShiftAdviceService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 移标建议
 */
@RestController
@RequestMapping("/api/bcn/beacon-shift-advice")
public class BcnBeaconShiftAdviceController extends BaseCrudController<BcnBeaconShiftAdvice> {

    private final BcnBeaconShiftAdviceService service;

    public BcnBeaconShiftAdviceController(BcnBeaconShiftAdviceService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnBeaconShiftAdvice> svc() {
        return service;
    }
}
