package com.jsshyh.maintenance.module.shp.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.shp.entity.ShpTrack;
import com.jsshyh.maintenance.module.shp.service.ShpTrackService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶轨迹
 */
@RestController
@RequestMapping("/api/shp/track")
public class ShpTrackController extends BaseCrudController<ShpTrack> {

    private final ShpTrackService service;

    public ShpTrackController(ShpTrackService service) {
        this.service = service;
    }

    @Override
    protected IService<ShpTrack> svc() {
        return service;
    }
}
