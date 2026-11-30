package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptSmartSuggest;
import com.jsshyh.maintenance.module.rpt.service.RptSmartSuggestService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 智能编制建议
 */
@RestController
@RequestMapping("/api/rpt/smart-suggest")
public class RptSmartSuggestController extends BaseCrudController<RptSmartSuggest> {

    private final RptSmartSuggestService service;

    public RptSmartSuggestController(RptSmartSuggestService service) {
        this.service = service;
    }

    @Override
    protected IService<RptSmartSuggest> svc() {
        return service;
    }
}
