package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysNotice;
import com.jsshyh.maintenance.module.sys.service.SysNoticeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 公告通知
 */
@RestController
@RequestMapping("/api/sys/notice")
public class SysNoticeController extends BaseCrudController<SysNotice> {

    private final SysNoticeService service;

    public SysNoticeController(SysNoticeService service) {
        this.service = service;
    }

    @Override
    protected IService<SysNotice> svc() {
        return service;
    }
}
