package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 维修技改建议
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_repair_forecast")
public class MroRepairForecast extends BaseEntity {
    /** 建议编号 */
    private String adviceNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 设备系统 */
    private String deviceSystem;

    /** 预测类型 */
    private String forecastType;

    /** 必要性 */
    private String necessity;

    /** 最佳实施时机 */
    private String bestTiming;

    /** 技改内容 */
    private String content;

    /** 预算建议(万元) */
    private BigDecimal budgetValue;

    /** 预算依据 */
    private String budgetNote;

    /** 实施计划 */
    private String planDesc;

    /** 依据说明 */
    private String basisDesc;

    /** 模型版本 */
    private String modelVersion;

    /** 生成时间 */
    private LocalDateTime genTime;

    /** 审核状态 */
    private String auditStatus;

    /** 审核人 */
    private String auditUser;

    /** 审核时间 */
    private LocalDateTime auditTime;

    /** 否决原因 */
    private String rejectReason;

    /** 备注 */
    private String remark;

}
