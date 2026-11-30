package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilDredgeVolume;
import com.jsshyh.maintenance.module.sil.service.SilDredgeVolumeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 疏浚工程量
 */
@RestController
@RequestMapping("/api/sil/dredge-volume")
public class SilDredgeVolumeController extends BaseCrudController<SilDredgeVolume> {

    private final SilDredgeVolumeService service;

    public SilDredgeVolumeController(SilDredgeVolumeService service) {
        this.service = service;
    }

    @Override
    protected IService<SilDredgeVolume> svc() {
        return service;
    }
}
