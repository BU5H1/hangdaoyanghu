package com.jsshyh.maintenance.module.base.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.base.entity.BizMaintainRecord;
import com.jsshyh.maintenance.module.base.service.BizMaintainRecordService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 维护记录
 */
@RestController
@RequestMapping("/api/base/maintain-record")
public class BizMaintainRecordController extends BaseCrudController<BizMaintainRecord> {

    private final BizMaintainRecordService service;

    public BizMaintainRecordController(BizMaintainRecordService service) {
        this.service = service;
    }

    @Override
    protected IService<BizMaintainRecord> svc() {
        return service;
    }
}
