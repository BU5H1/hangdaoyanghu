package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatMaterial;
import com.jsshyh.maintenance.module.mat.service.MatMaterialService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资品规档案
 */
@RestController
@RequestMapping("/api/mat/material")
public class MatMaterialController extends BaseCrudController<MatMaterial> {

    private final MatMaterialService service;

    public MatMaterialController(MatMaterialService service) {
        this.service = service;
    }

    @Override
    protected IService<MatMaterial> svc() {
        return service;
    }
}
