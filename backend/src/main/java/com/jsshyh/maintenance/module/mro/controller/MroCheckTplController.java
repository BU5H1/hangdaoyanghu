package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroCheckTpl;
import com.jsshyh.maintenance.module.mro.service.MroCheckTplService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 安全检查模板
 */
@RestController
@RequestMapping("/api/mro/check-tpl")
public class MroCheckTplController extends BaseCrudController<MroCheckTpl> {

    private final MroCheckTplService service;

    public MroCheckTplController(MroCheckTplService service) {
        this.service = service;
    }

    @Override
    protected IService<MroCheckTpl> svc() {
        return service;
    }
}
