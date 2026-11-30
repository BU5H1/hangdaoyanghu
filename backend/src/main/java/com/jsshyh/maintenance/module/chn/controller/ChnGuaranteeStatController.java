package com.jsshyh.maintenance.module.chn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.chn.entity.ChnGuaranteeStat;
import com.jsshyh.maintenance.module.chn.service.ChnGuaranteeStatService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度保证率统计
 */
@RestController
@RequestMapping("/api/chn/guarantee-stat")
public class ChnGuaranteeStatController extends BaseCrudController<ChnGuaranteeStat> {

    private final ChnGuaranteeStatService service;

    public ChnGuaranteeStatController(ChnGuaranteeStatService service) {
        this.service = service;
    }

    @Override
    protected IService<ChnGuaranteeStat> svc() {
        return service;
    }
}
