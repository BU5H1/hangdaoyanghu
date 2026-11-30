package com.jsshyh.maintenance.module.chn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 尺度预警阈值
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chn_scale_threshold")
public class ChnScaleThreshold extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 航道等级 */
    private String channelLevel;

    /** 季节 */
    private String season;

    /** 水深下限 */
    private BigDecimal depthMin;

    /** 宽度下限 */
    private BigDecimal widthMin;

    /** 弯曲半径下限 */
    private BigDecimal bendRadiusMin;

    /** 预警等级 */
    private String warnLevel;

    /** 有效期 */
    private String effectiveFrom;

    /** 有效期 */
    private String effectiveTo;

    /** 版本 */
    private String version;

}
