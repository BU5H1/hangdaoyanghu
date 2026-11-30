package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 淤积预报结果
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_forecast_result")
public class SilForecastResult extends BaseEntity {
    /** 预报任务 */
    private Long taskId;

    /** 航段 */
    private Long segmentId;

    /** 预报日期 */
    private LocalDate forecastDate;

    /** short/long/depth */
    private String forecastType;

    /** 预报淤积厚度 */
    private BigDecimal siltThickness;

    /** 预报淤积范围 */
    private BigDecimal siltRange;

    /** 发展方向 */
    private String direction;

    /** 预报水深 */
    private BigDecimal forecastDepth;

    /** 置信度 */
    private BigDecimal confidence;

    /** 结果版本 */
    private String dataVersion;

    /** 预报淤积区 */
    private String geom;

}
