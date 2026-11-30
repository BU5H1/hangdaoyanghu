package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 周期性淤积统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_period_stat")
public class SilPeriodStat extends BaseEntity {
    /** 周期类型 */
    private String periodType;

    /** 周期 */
    private String period;

    /** segment_id */
    private Long segmentId;

    /** 淤积量 */
    private BigDecimal siltVolume;

    /** 淤积速率 */
    private BigDecimal siltRate;

    /** 累积厚度 */
    private BigDecimal accumThickness;

    /** 规律描述 */
    private String ruleDesc;

    /** 趋势序列 */
    private String trendJson;

}
