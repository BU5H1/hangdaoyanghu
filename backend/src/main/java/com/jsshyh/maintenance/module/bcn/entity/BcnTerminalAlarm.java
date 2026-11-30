package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 终端异常告警
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_terminal_alarm")
public class BcnTerminalAlarm extends BaseEntity {
    /** alm_alarm_id */
    private Long almAlarmId;

    /** terminal_id */
    private Long terminalId;

    /** beacon_id */
    private Long beaconId;

    /** 类型 */
    private String alarmType;

    /** 等级 */
    private String alarmLevel;

    /** 实测值 */
    private String alarmValue;

    /** 阈值 */
    private String thresholdValue;

    /** 首次发生 */
    private String firstAt;

    /** 最近发生 */
    private String lastAt;

    /** 持续时长 */
    private Integer duration;

    /** 状态 */
    private String status;

}
