package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 淤积特征提取
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_feature")
public class SilFeature extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 数据期次 */
    private String surveyPeriod;

    /** 淤积厚度 */
    private BigDecimal siltThickness;

    /** 淤积面积 */
    private BigDecimal siltArea;

    /** 淤积体积 */
    private BigDecimal siltVolume;

    /** 强度等级 */
    private String intensityLevel;

    /** 淤积重心 */
    private BigDecimal gravityLon;

    /** 淤积重心 */
    private BigDecimal gravityLat;

    /** 高发区域 */
    private BigDecimal highFreqArea;

    /** 发展趋势 */
    private String trendDesc;

    /** GEO_POLY 淤积分布 */
    private BigDecimal geom;

}
