package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatCostStat;
import com.jsshyh.maintenance.module.mat.service.MatCostStatService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资成本统计
 */
@RestController
@RequestMapping("/api/mat/cost-stat")
public class MatCostStatController extends BaseCrudController<MatCostStat> {

    private final MatCostStatService service;

    public MatCostStatController(MatCostStatService service) {
        this.service = service;
    }

    @Override
    protected IService<MatCostStat> svc() {
        return service;
    }
}
