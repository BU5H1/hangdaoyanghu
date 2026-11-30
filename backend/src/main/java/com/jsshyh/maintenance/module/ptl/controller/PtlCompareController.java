package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlCompare;
import com.jsshyh.maintenance.module.ptl.service.PtlCompareService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 多期巡查对比
 */
@RestController
@RequestMapping("/api/ptl/compare")
public class PtlCompareController extends BaseCrudController<PtlCompare> {

    private final PtlCompareService service;

    public PtlCompareController(PtlCompareService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlCompare> svc() {
        return service;
    }
}
