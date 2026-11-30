package com.jsshyh.maintenance.module.pln.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pln.entity.PlnSchedule;
import com.jsshyh.maintenance.module.pln.service.PlnScheduleService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护排班
 */
@RestController
@RequestMapping("/api/pln/schedule")
public class PlnScheduleController extends BaseCrudController<PlnSchedule> {

    private final PlnScheduleService service;

    public PlnScheduleController(PlnScheduleService service) {
        this.service = service;
    }

    @Override
    protected IService<PlnSchedule> svc() {
        return service;
    }
}
