package com.jsshyh.maintenance.module.routine.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.routine.entity.PatrolRecord;
import com.jsshyh.maintenance.module.routine.service.PatrolRecordService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查记录
 */
@RestController
@RequestMapping("/api/routine/patrol-record")
public class PatrolRecordController extends BaseCrudController<PatrolRecord> {

    private final PatrolRecordService service;

    public PatrolRecordController(PatrolRecordService service) {
        this.service = service;
    }

    @Override
    protected IService<PatrolRecord> svc() {
        return service;
    }
}
