package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 水深变化对比
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_depth_compare")
public class SilDepthCompare extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 对比期次 */
    private Long surveyAId;

    /** 对比期次 */
    private Long surveyBId;

    /** 对比类型 */
    private String compareType;

    /** 淤积厚度 */
    private BigDecimal siltThicknessAvg;

    /** 淤积厚度 */
    private BigDecimal siltThicknessMax;

    /** 冲刷强度 */
    private BigDecimal scourDepth;

    /** 变化面积 */
    private BigDecimal changeArea;

    /** 变化趋势 */
    private String changeTrend;

    /** 成果文件 */
    private Long resultFileId;

    /** GEO_POLY 变化区域 */
    private BigDecimal geom;

}
