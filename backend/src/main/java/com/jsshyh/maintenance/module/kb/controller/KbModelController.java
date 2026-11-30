package com.jsshyh.maintenance.module.kb.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.kb.entity.KbModel;
import com.jsshyh.maintenance.module.kb.service.KbModelService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 行标博物馆
 */
@RestController
@RequestMapping("/api/kb/model")
public class KbModelController extends BaseCrudController<KbModel> {

    private final KbModelService service;

    public KbModelController(KbModelService service) {
        this.service = service;
    }

    @Override
    protected IService<KbModel> svc() {
        return service;
    }
}
