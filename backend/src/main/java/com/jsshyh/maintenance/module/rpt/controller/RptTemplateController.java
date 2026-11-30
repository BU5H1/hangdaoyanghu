package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptTemplate;
import com.jsshyh.maintenance.module.rpt.service.RptTemplateService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 报模板
 */
@RestController
@RequestMapping("/api/rpt/template")
public class RptTemplateController extends BaseCrudController<RptTemplate> {

    private final RptTemplateService service;

    public RptTemplateController(RptTemplateService service) {
        this.service = service;
    }

    @Override
    protected IService<RptTemplate> svc() {
        return service;
    }
}
