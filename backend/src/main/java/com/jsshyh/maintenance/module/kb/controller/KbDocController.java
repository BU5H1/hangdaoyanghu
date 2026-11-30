package com.jsshyh.maintenance.module.kb.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.kb.entity.KbDoc;
import com.jsshyh.maintenance.module.kb.service.KbDocService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 养护资料库
 */
@RestController
@RequestMapping("/api/kb/doc")
public class KbDocController extends BaseCrudController<KbDoc> {

    private final KbDocService service;

    public KbDocController(KbDocService service) {
        this.service = service;
    }

    @Override
    protected IService<KbDoc> svc() {
        return service;
    }
}
