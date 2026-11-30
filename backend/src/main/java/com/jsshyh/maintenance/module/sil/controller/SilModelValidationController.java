package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilModelValidation;
import com.jsshyh.maintenance.module.sil.service.SilModelValidationService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 模型验证
 */
@RestController
@RequestMapping("/api/sil/model-validation")
public class SilModelValidationController extends BaseCrudController<SilModelValidation> {

    private final SilModelValidationService service;

    public SilModelValidationController(SilModelValidationService service) {
        this.service = service;
    }

    @Override
    protected IService<SilModelValidation> svc() {
        return service;
    }
}
