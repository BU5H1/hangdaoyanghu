package com.jsshyh.maintenance.module.chn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 航段
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chn_segment")
public class ChnSegment extends BaseEntity {
    /** channel_id */
    private Long channelId;

    /** segment_code */
    private String segmentCode;

    /** 航段名称 */
    private String segmentName;

    /** 起止里程 */
    private BigDecimal startMileage;

    /** 起止里程 */
    private BigDecimal endMileage;

    /** 类型 */
    private String segmentType;

    /** 设计尺度 */
    private BigDecimal designDepth;

    /** 设计尺度 */
    private BigDecimal designWidth;

    /** 设计尺度 */
    private BigDecimal designBendRadius;

    /** 维护尺度 */
    private BigDecimal maintDepth;

    /** 维护尺度 */
    private BigDecimal maintWidth;

    /** 维护尺度 */
    private BigDecimal maintBendRadius;

    /** GEO_LINE 航段范围 */
    private BigDecimal geom;

}
