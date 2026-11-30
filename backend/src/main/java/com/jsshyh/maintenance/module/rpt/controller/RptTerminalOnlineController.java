package com.jsshyh.maintenance.module.rpt.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.rpt.entity.RptTerminalOnline;
import com.jsshyh.maintenance.module.rpt.service.RptTerminalOnlineService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 终端在线状态统计
 */
@RestController
@RequestMapping("/api/rpt/terminal-online")
public class RptTerminalOnlineController extends BaseCrudController<RptTerminalOnline> {

    private final RptTerminalOnlineService service;

    public RptTerminalOnlineController(RptTerminalOnlineService service) {
        this.service = service;
    }

    @Override
    protected IService<RptTerminalOnline> svc() {
        return service;
    }
}
