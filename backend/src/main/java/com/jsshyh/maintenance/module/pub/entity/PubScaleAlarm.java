package com.jsshyh.maintenance.module.pub.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 发布尺度报警
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pub_scale_alarm")
public class PubScaleAlarm extends BaseEntity {
    /** scale_id */
    private Long scaleId;

    /** segment_id */
    private Long segmentId;

    /** 类型 */
    private String alarmType;

    /** 实测值 */
    private String alarmValue;

    /** 阈值 */
    private String thresholdValue;

    /** 通知人员 */
    private String notifyTargets;

    /** 通知方式 */
    private String notifyChannel;

    /** 通知时间 */
    private LocalDateTime notifyAt;

    /** alm_alarm_id */
    private Long almAlarmId;

}
