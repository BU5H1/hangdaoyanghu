package com.jsshyh.maintenance.module.pln.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 养护工程进度
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pln_progress")
public class PlnProgress extends BaseEntity {
    /** task_id */
    private Long taskId;

    /** plan_id */
    private Long planId;

    /** 上报日期 */
    private LocalDate reportDate;

    /** 计划工程量 */
    private String plannedQty;

    /** 已完成工程量 */
    private String completedQty;

    /** 完成比例 */
    private BigDecimal completionRate;

    /** 逾期天数 */
    private Integer overdueDays;

    /** 状态 */
    private String progressStatus;

    /** 预警等级 */
    private String warnLevel;

    /** 附件 */
    private String attachmentIds;

}
