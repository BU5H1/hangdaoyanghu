package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubUpdatePolicy;
import com.jsshyh.maintenance.module.pub.service.PubUpdatePolicyService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 数据更新策略
 */
@RestController
@RequestMapping("/api/pub/update-policy")
public class PubUpdatePolicyController extends BaseCrudController<PubUpdatePolicy> {

    private final PubUpdatePolicyService service;

    public PubUpdatePolicyController(PubUpdatePolicyService service) {
        this.service = service;
    }

    @Override
    protected IService<PubUpdatePolicy> svc() {
        return service;
    }
}
