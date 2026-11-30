package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysFile;
import com.jsshyh.maintenance.module.sys.service.SysFileService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 附件
 */
@RestController
@RequestMapping("/api/sys/file")
public class SysFileController extends BaseCrudController<SysFile> {

    private final SysFileService service;

    public SysFileController(SysFileService service) {
        this.service = service;
    }

    @Override
    protected IService<SysFile> svc() {
        return service;
    }
}
