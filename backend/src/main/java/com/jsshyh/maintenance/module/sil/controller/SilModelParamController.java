package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilModelParam;
import com.jsshyh.maintenance.module.sil.service.SilModelParamService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 模型率定参数
 */
@RestController
@RequestMapping("/api/sil/model-param")
public class SilModelParamController extends BaseCrudController<SilModelParam> {

    private final SilModelParamService service;

    public SilModelParamController(SilModelParamService service) {
        this.service = service;
    }

    @Override
    protected IService<SilModelParam> svc() {
        return service;
    }
}
