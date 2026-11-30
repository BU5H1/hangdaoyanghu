package com.jsshyh.maintenance.module.sil.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sil.entity.SilAlarmDisposal;
import com.jsshyh.maintenance.module.sil.service.SilAlarmDisposalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 淤积预警处置
 */
@RestController
@RequestMapping("/api/sil/alarm-disposal")
public class SilAlarmDisposalController extends BaseCrudController<SilAlarmDisposal> {

    private final SilAlarmDisposalService service;

    public SilAlarmDisposalController(SilAlarmDisposalService service) {
        this.service = service;
    }

    @Override
    protected IService<SilAlarmDisposal> svc() {
        return service;
    }
}
