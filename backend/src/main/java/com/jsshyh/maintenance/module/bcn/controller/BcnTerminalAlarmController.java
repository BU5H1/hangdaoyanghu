package com.jsshyh.maintenance.module.bcn.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.bcn.entity.BcnTerminalAlarm;
import com.jsshyh.maintenance.module.bcn.service.BcnTerminalAlarmService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 终端异常告警
 */
@RestController
@RequestMapping("/api/bcn/terminal-alarm")
public class BcnTerminalAlarmController extends BaseCrudController<BcnTerminalAlarm> {

    private final BcnTerminalAlarmService service;

    public BcnTerminalAlarmController(BcnTerminalAlarmService service) {
        this.service = service;
    }

    @Override
    protected IService<BcnTerminalAlarm> svc() {
        return service;
    }
}
