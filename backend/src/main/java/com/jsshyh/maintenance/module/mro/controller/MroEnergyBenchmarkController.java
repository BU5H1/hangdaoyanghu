package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroEnergyBenchmark;
import com.jsshyh.maintenance.module.mro.service.MroEnergyBenchmarkService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 能耗标杆
 */
@RestController
@RequestMapping("/api/mro/energy-benchmark")
public class MroEnergyBenchmarkController extends BaseCrudController<MroEnergyBenchmark> {

    private final MroEnergyBenchmarkService service;

    public MroEnergyBenchmarkController(MroEnergyBenchmarkService service) {
        this.service = service;
    }

    @Override
    protected IService<MroEnergyBenchmark> svc() {
        return service;
    }
}
