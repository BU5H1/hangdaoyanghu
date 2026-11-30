package com.jsshyh.maintenance.module.routine.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 巡查轨迹
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("patrol_track")
public class PatrolTrack extends BaseEntity {
    /** 任务ID */
    private Long taskId;

    /** 记录时间 */
    private LocalDateTime recordTime;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 速率(km/h) */
    private BigDecimal speed;

    /** 里程(km) */
    private BigDecimal mileage;

}
