package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilMonitorData;
import com.jsshyh.maintenance.module.sil.service.SilMonitorDataService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 回淤监测感知数据
 */
@RestController
@RequestMapping("/api/sil/monitor-data")
public class SilMonitorDataController extends BaseCrudController<SilMonitorData> {

    private final SilMonitorDataService service;

    public SilMonitorDataController(SilMonitorDataService service) {
        this.service = service;
    }

    @Override
    protected IService<SilMonitorData> svc() {
        return service;
    }
}
