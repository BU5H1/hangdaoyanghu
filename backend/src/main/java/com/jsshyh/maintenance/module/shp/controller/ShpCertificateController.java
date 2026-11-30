package com.jsshyh.maintenance.module.shp.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.shp.entity.ShpCertificate;
import com.jsshyh.maintenance.module.shp.service.ShpCertificateService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 船舶证书
 */
@RestController
@RequestMapping("/api/shp/certificate")
public class ShpCertificateController extends BaseCrudController<ShpCertificate> {

    private final ShpCertificateService service;

    public ShpCertificateController(ShpCertificateService service) {
        this.service = service;
    }

    @Override
    protected IService<ShpCertificate> svc() {
        return service;
    }
}
