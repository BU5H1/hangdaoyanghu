package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 计划执行统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_plan_exec")
public class RptPlanExec extends BaseEntity {
    /** 周期 */
    private String period;

    /** 机构 */
    private Long orgId;

    /** plan_id */
    private Long planId;

    /** 计划完成率 */
    private BigDecimal planCompletionRate;

    /** 任务执行率 */
    private BigDecimal taskExecRate;

    /** 及时处置率 */
    private BigDecimal timelyDisposeRate;

    /** 逾期率 */
    private BigDecimal overdueRate;

    /** 计划执行对比 */
    private String compareJson;

}
