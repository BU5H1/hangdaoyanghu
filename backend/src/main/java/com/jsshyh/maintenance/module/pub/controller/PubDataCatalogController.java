package com.jsshyh.maintenance.module.pub.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.pub.entity.PubDataCatalog;
import com.jsshyh.maintenance.module.pub.service.PubDataCatalogService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 尺度数据资源目录
 */
@RestController
@RequestMapping("/api/pub/data-catalog")
public class PubDataCatalogController extends BaseCrudController<PubDataCatalog> {

    private final PubDataCatalogService service;

    public PubDataCatalogController(PubDataCatalogService service) {
        this.service = service;
    }

    @Override
    protected IService<PubDataCatalog> svc() {
        return service;
    }
}
