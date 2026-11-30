package com.jsshyh.maintenance.module.mro.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mro.entity.MroHazardKb;
import com.jsshyh.maintenance.module.mro.service.MroHazardKbService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 安全隐患知识库
 */
@RestController
@RequestMapping("/api/mro/hazard-kb")
public class MroHazardKbController extends BaseCrudController<MroHazardKb> {

    private final MroHazardKbService service;

    public MroHazardKbController(MroHazardKbService service) {
        this.service = service;
    }

    @Override
    protected IService<MroHazardKb> svc() {
        return service;
    }
}
