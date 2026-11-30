package com.jsshyh.maintenance.module.mat.controller;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jsshyh.maintenance.common.BaseCrudController;
import com.jsshyh.maintenance.module.mat.entity.MatCategory;
import com.jsshyh.maintenance.module.mat.service.MatCategoryService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 物资分类
 */
@RestController
@RequestMapping("/api/mat/category")
public class MatCategoryController extends BaseCrudController<MatCategory> {

    private final MatCategoryService service;

    public MatCategoryController(MatCategoryService service) {
        this.service = service;
    }

    @Override
    protected IService<MatCategory> svc() {
        return service;
    }
}
