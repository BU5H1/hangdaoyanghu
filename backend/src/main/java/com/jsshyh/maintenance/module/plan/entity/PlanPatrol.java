package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 巡查维护计划
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_patrol")
public class PlanPatrol extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 巡查维护计划名称 */
    private String name;

    /** 责任单位 */
    private String dutyUnit;

    /** 资金预算额度(万) */
    private BigDecimal budget;

    /** 执行周期开始 */
    private LocalDate cycleStart;

    /** 执行周期结束 */
    private LocalDate cycleEnd;

    /** 下发状态 */
    private String issueStatus;

    /** 计划年度 */
    private Integer year;

    /** 巡查类型 */
    private String patrolType;

    /** 备注 */
    private String remark;

}
