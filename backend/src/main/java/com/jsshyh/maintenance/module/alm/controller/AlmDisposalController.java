package com.jsshyh.maintenance.module.alm.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.alm.entity.AlmDisposal;
import com.jsshyh.maintenance.module.alm.service.AlmDisposalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 告警处置
 */
@RestController
@RequestMapping("/api/alm/disposal")
public class AlmDisposalController extends BaseCrudController<AlmDisposal> {

    private final AlmDisposalService service;

    public AlmDisposalController(AlmDisposalService service) {
        this.service = service;
    }

    @Override
    protected IService<AlmDisposal> svc() {
        return service;
    }
}
