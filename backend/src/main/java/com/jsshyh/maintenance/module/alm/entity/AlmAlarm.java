package com.jsshyh.maintenance.module.alm.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 统一告警
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alm_alarm")
public class AlmAlarm extends BaseEntity {
    /** 告警编号 */
    private String alarmNo;

    /** 来源域：beacon/terminal/scale/silt/geofence/ */
    private String alarmDomain;

    /** 告警类型 */
    private String alarmType;

    /** 一般/较重/严重 */
    private String alarmLevel;

    /** 业务对象类型 */
    private String bizType;

    /** 业务对象主键 */
    private Long bizId;

    /** 告警标题 */
    private String title;

    /** 告警内容 */
    private String content;

    /** 告警位置 */
    private BigDecimal lon;

    /** 告警位置 */
    private BigDecimal lat;

    /** 告警空间点 */
    private String geom;

    /** 发现时间 */
    private LocalDateTime detectTime;

    /** 自动识别/人工上报/巡查发现 */
    private String detectSource;

    /** pending/dispatched/handling/closed/inval */
    private String status;

    /** 当前处置人 */
    private Long currentHandlerId;

    /** 推送渠道 */
    private String pushChannels;

    /** 销号时间 */
    private LocalDateTime closedAt;

}
