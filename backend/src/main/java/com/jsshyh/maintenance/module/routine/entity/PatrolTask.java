package com.jsshyh.maintenance.module.routine.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 巡查任务
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("patrol_task")
public class PatrolTask extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 单位 */
    private String unitName;

    /** 任务名称 */
    private String name;

    /** 任务类型 */
    private String taskType;

    /** 月份 */
    private String month;

    /** 任务开始时间 */
    private LocalDate startTime;

    /** 任务结束时间 */
    private LocalDate endTime;

    /** 任务状态 */
    private String status;

    /** 来源计划 */
    private Long planId;

    /** 行政区划 */
    private String district;

    /** 负责人 */
    private String handler;

    /** 完成时间 */
    private LocalDateTime finishTime;

}
