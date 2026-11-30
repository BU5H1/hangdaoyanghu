package com.jsshyh.maintenance.module.mon.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 监测观测数据
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mon_observation")
public class MonObservation extends BaseEntity {
    /** station_id */
    private Long stationId;

    /** 要素 */
    private String metricCode;

    /** 观测时间 */
    private LocalDateTime obsTime;

    /** 观测值 */
    private String obsValue;

    /** 质量标记 */
    private String qualityFlag;

    /** 来源 */
    private String dataSource;

    /** 原始数据 */
    private String rawJson;

}
