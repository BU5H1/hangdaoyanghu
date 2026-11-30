package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilTerrainModel;
import com.jsshyh.maintenance.module.sil.service.SilTerrainModelService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 水下地形重构
 */
@RestController
@RequestMapping("/api/sil/terrain-model")
public class SilTerrainModelController extends BaseCrudController<SilTerrainModel> {

    private final SilTerrainModelService service;

    public SilTerrainModelController(SilTerrainModelService service) {
        this.service = service;
    }

    @Override
    protected IService<SilTerrainModel> svc() {
        return service;
    }
}
