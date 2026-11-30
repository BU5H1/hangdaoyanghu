package com.jsshyh.maintenance.module.shp.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.shp.entity.ShpPositionTerminal;
import com.jsshyh.maintenance.module.shp.service.ShpPositionTerminalService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶定位终端
 */
@RestController
@RequestMapping("/api/shp/position-terminal")
public class ShpPositionTerminalController extends BaseCrudController<ShpPositionTerminal> {

    private final ShpPositionTerminalService service;

    public ShpPositionTerminalController(ShpPositionTerminalService service) {
        this.service = service;
    }

    @Override
    protected IService<ShpPositionTerminal> svc() {
        return service;
    }
}
