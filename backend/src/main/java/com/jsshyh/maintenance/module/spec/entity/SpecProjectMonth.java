package com.jsshyh.maintenance.module.spec.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 项目月度进展
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("spec_project_month")
public class SpecProjectMonth extends BaseEntity {
    /** 项目ID */
    private Long projectId;

    /** 填报月份 */
    private String month;

    /** 当月完成率(%) */
    private BigDecimal finishRate;

    /** 本月进度(%) */
    private BigDecimal progress;

    /** 支付金额(万) */
    private BigDecimal payAmount;

    /** 支付款项 */
    private String payItem;

}
