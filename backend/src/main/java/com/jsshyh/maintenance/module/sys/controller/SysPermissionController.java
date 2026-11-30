package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysPermission;
import com.jsshyh.maintenance.module.sys.service.SysPermissionService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 权限资源
 */
@RestController
@RequestMapping("/api/sys/permission")
public class SysPermissionController extends BaseCrudController<SysPermission> {

    private final SysPermissionService service;

    public SysPermissionController(SysPermissionService service) {
        this.service = service;
    }

    @Override
    protected IService<SysPermission> svc() {
        return service;
    }
}
