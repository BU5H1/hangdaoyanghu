package com.jsshyh.maintenance.module.chn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 浅点
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chn_shoal")
public class ChnShoal extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** survey_id */
    private Long surveyId;

    /** 浅点名称 */
    private String shoalName;

    /** 水深 */
    private BigDecimal depth;

    /** 面积 */
    private BigDecimal area;

    /** 淤积厚度 */
    private BigDecimal siltThickness;

    /** 变化趋势 */
    private String changeTrend;

    /** 严重程度 */
    private String severity;

    /** 位置 */
    private BigDecimal lon;

    /** 位置 */
    private BigDecimal lat;

    /** 位置 */
    private BigDecimal geom;

}
