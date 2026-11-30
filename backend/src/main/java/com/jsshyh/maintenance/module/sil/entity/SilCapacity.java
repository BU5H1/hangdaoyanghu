package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 尺度保障能力评估
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_capacity")
public class SilCapacity extends BaseEntity {
    /** 周期 */
    private String period;

    /** 区域 */
    private String regionCode;

    /** segment_id */
    private Long segmentId;

    /** 预报依据 */
    private String forecastRef;

    /** scale_standard_id */
    private Long scaleStandardId;

    /** 达标率 */
    private BigDecimal guaranteeRate;

    /** 保障水平 */
    private String assessLevel;

    /** 风险点 */
    private String riskPoints;

    /** 评估报告 */
    private Long reportFileId;

}
