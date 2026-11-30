package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnTerminalBind;
import com.jsshyh.maintenance.module.bcn.service.BcnTerminalBindService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标终端绑定
 */
@RestController
@RequestMapping("/api/bcn/terminal-bind")
public class BcnTerminalBindController extends BaseCrudController<BcnTerminalBind> {

    private final BcnTerminalBindService service;

    public BcnTerminalBindController(BcnTerminalBindService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnTerminalBind> svc() {
        return service;
    }
}
