package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 淤积预警
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_alarm")
public class SilAlarm extends BaseEntity {
    /** alm_alarm_id */
    private Long almAlarmId;

    /** segment_id */
    private Long segmentId;

    /** 类型 */
    private String alarmType;

    /** 等级 */
    private String alarmLevel;

    /** threshold_id */
    private Long thresholdId;

    /** forecast_result_id */
    private Long forecastResultId;

    /** 触发值 */
    private String alarmValue;

    /** 阈值 */
    private String thresholdValue;

    /** 预警时间 */
    private LocalDateTime alarmTime;

    /** 影响长度 */
    private BigDecimal affectedLength;

    /** 状态 */
    private String status;

}
