package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.sys.entity.SysUser;
import com.jsshyh.maintenance.module.sys.service.SysUserService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 用户
 */
@RestController
@RequestMapping("/api/sys/user")
public class SysUserController extends BaseCrudController<SysUser> {

    private final SysUserService service;

    public SysUserController(SysUserService service) {
        this.service = service;
    }

    @Override
    protected IService<SysUser> svc() {
        return service;
    }
}
