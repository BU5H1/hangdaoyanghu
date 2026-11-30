package com.jsshyh.maintenance.module.rpt.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 水文气象时序统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("rpt_hydro_series")
public class RptHydroSeries extends BaseEntity {
    /** 周期 */
    private String period;

    /** station_id */
    private Long stationId;

    /** 要素 */
    private String metricCode;

    /** 极值与均值 */
    private String maxValue;

    /** 极值与均值 */
    private String minValue;

    /** 极值与均值 */
    private String avgValue;

    /** 趋势 */
    private String trend;

    /** 周期分析 */
    private String cycleDesc;

    /** 时序序列 */
    private String seriesJson;

}
