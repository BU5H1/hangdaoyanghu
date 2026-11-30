package com.jsshyh.maintenance.module.ptl.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.ptl.entity.PtlRoute;
import com.jsshyh.maintenance.module.ptl.service.PtlRouteService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 巡查路线
 */
@RestController
@RequestMapping("/api/ptl/route")
public class PtlRouteController extends BaseCrudController<PtlRoute> {

    private final PtlRouteService service;

    public PtlRouteController(PtlRouteService service) {
        this.service = service;
    }

    @Override
    protected IService<PtlRoute> svc() {
        return service;
    }
}
