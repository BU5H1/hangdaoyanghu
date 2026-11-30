package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 航标异常告警
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_beacon_alarm")
public class BcnBeaconAlarm extends BaseEntity {
    /** alm_alarm_id */
    private Long almAlarmId;

    /** beacon_id */
    private Long beaconId;

    /** 类型 */
    private String alarmType;

    /** 等级 */
    private String alarmLevel;

    /** 来源 */
    private String detectSource;

    /** 识别时间 */
    private LocalDateTime detectAt;

    /** 异常位置 */
    private BigDecimal lon;

    /** 异常位置 */
    private BigDecimal lat;

    /** 异常位置 */
    private BigDecimal geom;

    /** 影响范围 */
    private String affectRange;

    /** 风险等级 */
    private String riskLevel;

    /** 现场快照 */
    private String snapshot;

    /** 状态 */
    private String status;

}
