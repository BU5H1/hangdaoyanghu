package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 生产计划统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_plan_summary")
public class RptPlanSummary extends BaseEntity {
    /** 周期 */
    private String period;

    /** 机构 */
    private Long orgId;

    /** 计划类型 */
    private String planType;

    /** 计划数 */
    private String planCount;

    /** 总工程量 */
    private String totalQty;

    /** 已完成量 */
    private String completedQty;

    /** JSON 资源配置汇总 */
    private String resourceSummary;

}
