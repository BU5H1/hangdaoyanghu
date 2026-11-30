package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 巡查定时计划
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_patrol_timed")
public class PlanPatrolTimed extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 定时计划名称 */
    private String name;

    /** 责任单位 */
    private String dutyUnit;

    /** 计划年度 */
    private Integer year;

    /** 已下发任务 */
    private Integer issuedTasks;

    /** 已完成任务 */
    private Integer finishedTasks;

    /** 执行规则 */
    private String ruleDesc;

    /** 状态 */
    private String status;

}
