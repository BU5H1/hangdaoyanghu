package com.jsshyh.maintenance.module.tele.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.tele.entity.HbTerminal;
import com.jsshyh.maintenance.module.tele.service.HbTerminalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 航标终端
 */
@RestController
@RequestMapping("/api/tele/terminal")
public class HbTerminalController extends BaseCrudController<HbTerminal> {

    private final HbTerminalService service;

    public HbTerminalController(HbTerminalService service) {
        this.service = service;
    }

    @Override
    protected IService<HbTerminal> svc() {
        return service;
    }
}
