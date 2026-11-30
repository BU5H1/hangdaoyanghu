package com.jsshyh.maintenance.module.spec.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.spec.entity.SpecProjectNode;
import com.jsshyh.maintenance.module.spec.service.SpecProjectNodeService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 项目节点
 */
@RestController
@RequestMapping("/api/spec/project-node")
public class SpecProjectNodeController extends BaseCrudController<SpecProjectNode> {

    private final SpecProjectNodeService service;

    public SpecProjectNodeController(SpecProjectNodeService service) {
        this.service = service;
    }

    @Override
    protected IService<SpecProjectNode> svc() {
        return service;
    }
}
