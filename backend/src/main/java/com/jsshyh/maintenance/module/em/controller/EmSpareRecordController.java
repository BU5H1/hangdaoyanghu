package com.jsshyh.maintenance.module.em.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.em.entity.EmSpareRecord;
import com.jsshyh.maintenance.module.em.service.EmSpareRecordService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 备品出入库记录
 */
@RestController
@RequestMapping("/api/em/spare-record")
public class EmSpareRecordController extends BaseCrudController<EmSpareRecord> {

    private final EmSpareRecordService service;

    public EmSpareRecordController(EmSpareRecordService service) {
        this.service = service;
    }

    @Override
    protected IService<EmSpareRecord> svc() {
        return service;
    }
}
