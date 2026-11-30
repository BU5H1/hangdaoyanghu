package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 报异常指标解读
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_metric_anomaly")
public class RptMetricAnomaly extends BaseEntity {
    /** 报表类型 */
    private String reportType;

    /** report_instance_id */
    private Long reportInstanceId;

    /** 指标 */
    private String metricName;

    /** 指标值 */
    private String metricValue;

    /** 正常范围 */
    private String normalRange;

    /** 类型 */
    private String anomalyType;

    /** 成因解读 */
    private String causeAnalysis;

    /** 影响分析 */
    private String impactAnalysis;

    /** 建议 */
    private String suggest;

    /** 状态 */
    private String status;

}
