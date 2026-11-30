package com.jsshyh.maintenance.module.enav.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.enav.entity.EnavRenderRule;
import com.jsshyh.maintenance.module.enav.service.EnavRenderRuleService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 要素渲染规则
 */
@RestController
@RequestMapping("/api/enav/render-rule")
public class EnavRenderRuleController extends BaseCrudController<EnavRenderRule> {

    private final EnavRenderRuleService service;

    public EnavRenderRuleController(EnavRenderRuleService service) {
        this.service = service;
    }

    @Override
    protected IService<EnavRenderRule> svc() {
        return service;
    }
}
