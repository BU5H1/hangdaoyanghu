package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 淤积预警阈值
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_threshold")
public class SilThreshold extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 航道等级 */
    private String channelLevel;

    /** 类型 */
    private String thresholdType;

    /** 等级 */
    private String level;

    /** 阈值 */
    private String thresholdValue;

    /** 有效期 */
    private String effectiveFrom;

    /** 有效期 */
    private String effectiveTo;

}
