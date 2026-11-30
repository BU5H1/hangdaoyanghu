package com.jsshyh.maintenance.module.mob.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 移动端打卡
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mob_checkin")
public class MobCheckin extends BaseEntity {
    /** user_id */
    private Long userId;

    /** task_id */
    private Long taskId;

    /** patrol_record_id */
    private Long patrolRecordId;

    /** 类型 */
    private String checkinType;

    /** 打卡时间 */
    private LocalDateTime checkinTime;

    /** 位置 */
    private BigDecimal lon;

    /** 位置 */
    private BigDecimal lat;

    /** 位置 */
    private BigDecimal geom;

    /** 地址 */
    private String address;

    /** 轨迹 */
    private Long trackId;

    /** 设备信息 */
    private String deviceInfo;

    /** 位置校验是否通过 */
    private String validFlag;

}
