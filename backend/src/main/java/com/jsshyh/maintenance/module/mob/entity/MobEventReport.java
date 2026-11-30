package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 移动端事件上报
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_event_report")
public class MobEventReport extends BaseEntity {
    /** user_id */
    private Long userId;

    /** issue_id */
    private Long issueId;

    /** 事件类型 */
    private String eventType;

    /** 描述 */
    private String eventDesc;

    /** 位置 */
    private BigDecimal lon;

    /** 位置 */
    private BigDecimal lat;

    /** 位置 */
    private BigDecimal geom;

    /** 上报时间 */
    private LocalDateTime reportTime;

    /** 影像 */
    private String mediaIds;

    /** 语音 */
    private Long voiceId;

    /** 设备信息 */
    private String deviceInfo;

    /** 同步状态 */
    private String syncStatus;

    /** 自动分类结果 */
    private String autoClassifyResult;

}
