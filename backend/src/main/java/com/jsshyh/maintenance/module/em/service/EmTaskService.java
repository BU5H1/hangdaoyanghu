package com.jsshyh.maintenance.module.em.service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.jsshyh.maintenance.module.em.entity.EmTask;
import com.jsshyh.maintenance.module.em.mapper.EmTaskMapper;
import org.springframework.stereotype.Service;

@Service
public class EmTaskService extends ServiceImpl<EmTaskMapper, EmTask> {
}
