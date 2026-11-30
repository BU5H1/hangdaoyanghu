package com.jsshyh.maintenance.module.chn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.chn.entity.ChnSegment;
import com.jsshyh.maintenance.module.chn.service.ChnSegmentService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航段
 */
@RestController
@RequestMapping("/api/chn/segment")
public class ChnSegmentController extends BaseCrudController<ChnSegment> {

    private final ChnSegmentService service;

    public ChnSegmentController(ChnSegmentService service) {
        this.service = service;
    }

    @Override
    protected IService<ChnSegment> svc() {
        return service;
    }
}
