package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubScaleData;
import com.jsshyh.maintenance.module.pub.service.PubScaleDataService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护尺度数据
 */
@RestController
@RequestMapping("/api/pub/scale-data")
public class PubScaleDataController extends BaseCrudController<PubScaleData> {

    private final PubScaleDataService service;

    public PubScaleDataController(PubScaleDataService service) {
        this.service = service;
    }

    @Override
    protected IService<PubScaleData> svc() {
        return service;
    }
}
