package com.jsshyh.maintenance.module.routine.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.routine.entity.PatrolTrack;
import com.jsshyh.maintenance.module.routine.service.PatrolTrackService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查轨迹
 */
@RestController
@RequestMapping("/api/routine/patrol-track")
public class PatrolTrackController extends BaseCrudController<PatrolTrack> {

    private final PatrolTrackService service;

    public PatrolTrackController(PatrolTrackService service) {
        this.service = service;
    }

    @Override
    protected IService<PatrolTrack> svc() {
        return service;
    }
}
