package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysRolePermission;
import com.jsshyh.maintenance.module.sys.service.SysRolePermissionService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 角色权限关联
 */
@RestController
@RequestMapping("/api/sys/role-permission")
public class SysRolePermissionController extends BaseCrudController<SysRolePermission> {

    private final SysRolePermissionService service;

    public SysRolePermissionController(SysRolePermissionService service) {
        this.service = service;
    }

    @Override
    protected IService<SysRolePermission> svc() {
        return service;
    }
}
