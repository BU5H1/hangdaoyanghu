package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlArchive;
import com.jsshyh.maintenance.module.ptl.service.PtlArchiveService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查成果归档
 */
@RestController
@RequestMapping("/api/ptl/archive")
public class PtlArchiveController extends BaseCrudController<PtlArchive> {

    private final PtlArchiveService service;

    public PtlArchiveController(PtlArchiveService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlArchive> svc() {
        return service;
    }
}
