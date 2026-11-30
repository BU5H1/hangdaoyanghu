package com.jsshyh.maintenance.module.viz.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.viz.entity.VizQueryLog;
import com.jsshyh.maintenance.module.viz.service.VizQueryLogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 空间查询日志
 */
@RestController
@RequestMapping("/api/viz/query-log")
public class VizQueryLogController extends BaseCrudController<VizQueryLog> {

    private final VizQueryLogService service;

    public VizQueryLogController(VizQueryLogService service) {
        this.service = service;
    }

    @Override
    protected IService<VizQueryLog> svc() {
        return service;
    }
}
