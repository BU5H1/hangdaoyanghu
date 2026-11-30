package com.jsshyh.maintenance.module.check.service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.jsshyh.maintenance.module.check.entity.TechCheck;
import com.jsshyh.maintenance.module.check.mapper.TechCheckMapper;
import org.springframework.stereotype.Service;

@Service
public class TechCheckService extends ServiceImpl<TechCheckMapper, TechCheck> {
}
