package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatAbnormalUsage;
import com.jsshyh.maintenance.module.mat.service.MatAbnormalUsageService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 异常领用线索
 */
@RestController
@RequestMapping("/api/mat/abnormal-usage")
public class MatAbnormalUsageController extends BaseCrudController<MatAbnormalUsage> {

    private final MatAbnormalUsageService service;

    public MatAbnormalUsageController(MatAbnormalUsageService service) {
        this.service = service;
    }

    @Override
    protected IService<MatAbnormalUsage> svc() {
        return service;
    }
}
