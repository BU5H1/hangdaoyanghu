package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysUserRole;
import com.jsshyh.maintenance.module.sys.service.SysUserRoleService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 用户角色关联
 */
@RestController
@RequestMapping("/api/sys/user-role")
public class SysUserRoleController extends BaseCrudController<SysUserRole> {

    private final SysUserRoleService service;

    public SysUserRoleController(SysUserRoleService service) {
        this.service = service;
    }

    @Override
    protected IService<SysUserRole> svc() {
        return service;
    }
}
