package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysRole;
import com.jsshyh.maintenance.module.sys.service.SysRoleService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 角色
 */
@RestController
@RequestMapping("/api/sys/role")
public class SysRoleController extends BaseCrudController<SysRole> {

    private final SysRoleService service;

    public SysRoleController(SysRoleService service) {
        this.service = service;
    }

    @Override
    protected IService<SysRole> svc() {
        return service;
    }
}
