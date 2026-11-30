package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilModel;
import com.jsshyh.maintenance.module.sil.service.SilModelService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 回淤分析模型
 */
@RestController
@RequestMapping("/api/sil/model")
public class SilModelController extends BaseCrudController<SilModel> {

    private final SilModelService service;

    public SilModelController(SilModelService service) {
        this.service = service;
    }

    @Override
    protected IService<SilModel> svc() {
        return service;
    }
}
