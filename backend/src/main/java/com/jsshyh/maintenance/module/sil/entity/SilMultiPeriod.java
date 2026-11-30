package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 多期淤积对比
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_multi_period")
public class SilMultiPeriod extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 对比期次集合 */
    private String periods;

    /** 分布差异 */
    private String distributionDiff;

    /** 厚度差异 */
    private BigDecimal thicknessDiff;

    /** 变化量 */
    private BigDecimal changeVolume;

    /** 治理效果 */
    private String governanceEffect;

    /** 对比图件 */
    private Long chartFileId;

}
