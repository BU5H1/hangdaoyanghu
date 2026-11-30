package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 预报实测对比
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_forecast_compare")
public class SilForecastCompare extends BaseEntity {
    /** forecast_result_id */
    private Long forecastResultId;

    /** 实测数据 */
    private Long observedSurveyId;

    /** 预报值 */
    private String forecastValue;

    /** 实测值 */
    private String actualValue;

    /** 误差 */
    private String errorValue;

    /** 误差率 */
    private BigDecimal errorRate;

    /** 对比时间 */
    private LocalDateTime compareAt;

    /** 参数优化建议 */
    private String optimizeSuggest;

}
