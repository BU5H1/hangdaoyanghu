package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 报实例
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_instance")
public class RptInstance extends BaseEntity {
    /** template_id */
    private BigDecimal templateId;

    /** 报告周期 */
    private String reportPeriod;

    /** 生成日期 */
    private LocalDate reportDate;

    /** 机构 */
    private Long orgId;

    /** 报表文件 */
    private Long fileId;

    /** 状态 */
    private String status;

    /** 生成人 */
    private String generatedBy;

}
