package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilArchive;
import com.jsshyh.maintenance.module.sil.service.SilArchiveService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 预报成果归档
 */
@RestController
@RequestMapping("/api/sil/archive")
public class SilArchiveController extends BaseCrudController<SilArchive> {

    private final SilArchiveService service;

    public SilArchiveController(SilArchiveService service) {
        this.service = service;
    }

    @Override
    protected IService<SilArchive> svc() {
        return service;
    }
}
