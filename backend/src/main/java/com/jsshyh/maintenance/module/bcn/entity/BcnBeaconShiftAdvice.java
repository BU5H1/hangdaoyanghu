package com.jsshyh.maintenance.module.bcn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 移标建议
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("bcn_beacon_shift_advice")
public class BcnBeaconShiftAdvice extends BaseEntity {
    /** beacon_id */
    private Long beaconId;

    /** 触发类型 */
    private String triggerType;

    /** 关联探测成果 */
    private Long surveyId;

    /** 关联淤积特征 */
    private Long silFeatureId;

    /** 当前水深 */
    private BigDecimal currentDepth;

    /** 淤积厚度 */
    private BigDecimal siltThickness;

    /** 建议位置 */
    private String adviceLon;

    /** 建议位置 */
    private String adviceLat;

    /** 建议位置 */
    private String adviceGeom;

    /** 调整方向 */
    private String adjustDirection;

    /** 移动距离 */
    private BigDecimal shiftDistance;

    /** 布设优化方案 */
    private String schemeDesc;

    /** 置信度 */
    private String confidence;

    /** 状态 */
    private String status;

    /** 审核信息 */
    private Long reviewerId;

    /** 审核信息 */
    private String reviewAt;

}
