package com.jsshyh.maintenance.module.chn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.chn.entity.ChnScaleStandard;
import com.jsshyh.maintenance.module.chn.service.ChnScaleStandardService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度标准
 */
@RestController
@RequestMapping("/api/chn/scale-standard")
public class ChnScaleStandardController extends BaseCrudController<ChnScaleStandard> {

    private final ChnScaleStandardService service;

    public ChnScaleStandardController(ChnScaleStandardService service) {
        this.service = service;
    }

    @Override
    protected IService<ChnScaleStandard> svc() {
        return service;
    }
}
