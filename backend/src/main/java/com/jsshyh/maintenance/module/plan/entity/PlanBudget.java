package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 例行资金预算
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_budget")
public class PlanBudget extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 计划名称 */
    private String name;

    /** 计划年度 */
    private Integer year;

    /** 金额(万元) */
    private BigDecimal amount;

    /** 计划状态 */
    private String status;

    /** 备注 */
    private String remark;

}
