package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 航道水深预报
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_depth_forecast")
public class SilDepthForecast extends BaseEntity {
    /** task_id */
    private Long taskId;

    /** segment_id */
    private Long segmentId;

    /** 预报日期 */
    private LocalDate forecastDate;

    /** 水位 */
    private String waterLevel;

    /** 潮汐 */
    private String tide;

    /** 气象条件 */
    private String weather;

    /** 预报水深 */
    private BigDecimal forecastDepth;

    /** 可通航水深 */
    private BigDecimal navigableDepth;

    /** 通航条件 */
    private String conditionDesc;

    /** GEO_POLY 预报分布 */
    private BigDecimal geom;

}
