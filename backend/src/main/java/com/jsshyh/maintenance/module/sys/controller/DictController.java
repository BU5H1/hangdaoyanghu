package com.jsshyh.maintenance.module.sys.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.jsshyh.maintenance.common.R;
import com.jsshyh.maintenance.module.sys.entity.SysDictData;
import com.jsshyh.maintenance.module.sys.entity.SysDictType;
import com.jsshyh.maintenance.module.sys.service.SysDictDataService;
import com.jsshyh.maintenance.module.sys.service.SysDictTypeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 数据字典
 */
@RestController
@RequestMapping("/api/dict")
public class DictController {

    private final SysDictTypeService typeService;
    private final SysDictDataService dataService;

    public DictController(SysDictTypeService typeService, SysDictDataService dataService) {
        this.typeService = typeService;
        this.dataService = dataService;
    }

    @GetMapping("/list/{type}")
    public R<List<SysDictData>> list(@PathVariable String type) {
        return R.ok(dataService.list(new QueryWrapper<SysDictData>()
                .eq("dict_type", type).orderByAsc("sort")));
    }

    @GetMapping("/all")
    public R<Map<String, List<SysDictData>>> all() {
        Map<String, List<SysDictData>> result = new LinkedHashMap<>();
        for (SysDictType type : typeService.list()) {
            result.put(type.getDictType(), dataService.list(new QueryWrapper<SysDictData>()
                    .eq("dict_type", type.getDictType()).orderByAsc("sort")));
        }
        return R.ok(result);
    }
}
