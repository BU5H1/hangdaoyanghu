package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatConsumeWriteoff;
import com.jsshyh.maintenance.module.mat.service.MatConsumeWriteoffService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 消耗核销单
 */
@RestController
@RequestMapping("/api/mat/consume-writeoff")
public class MatConsumeWriteoffController extends BaseCrudController<MatConsumeWriteoff> {

    private final MatConsumeWriteoffService service;

    public MatConsumeWriteoffController(MatConsumeWriteoffService service) {
        this.service = service;
    }

    @Override
    protected IService<MatConsumeWriteoff> svc() {
        return service;
    }
}
