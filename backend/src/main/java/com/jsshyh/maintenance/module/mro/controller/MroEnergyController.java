package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroEnergy;
import com.jsshyh.maintenance.module.mro.service.MroEnergyService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶能耗记录
 */
@RestController
@RequestMapping("/api/mro/energy")
public class MroEnergyController extends BaseCrudController<MroEnergy> {

    private final MroEnergyService service;

    public MroEnergyController(MroEnergyService service) {
        this.service = service;
    }

    @Override
    protected IService<MroEnergy> svc() {
        return service;
    }
}
