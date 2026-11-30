package com.jsshyh.maintenance.module.mon.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 站点监测要素
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mon_station_metric")
public class MonStationMetric extends BaseEntity {
    /** station_id */
    private Long stationId;

    /** 要素编码 */
    private String metricCode;

    /** 要素名称 */
    private String metricName;

    /** 单位 */
    private String unit;

    /** 精度 */
    private String precision;

    /** 采样间隔 */
    private Integer sampleInterval;

    /** 有效范围 */
    private String validMin;

    /** 有效范围 */
    private String validMax;

    /** JSON 告警阈值 */
    private String alarmThreshold;

    /** 状态 */
    private String status;

}
