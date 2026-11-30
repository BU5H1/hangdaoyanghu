package com.jsshyh.maintenance.module.chn.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 尺度标准
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("chn_scale_standard")
public class ChnScaleStandard extends BaseEntity {
    /** segment_id */
    private Long segmentId;

    /** 类型 */
    private String standardType;

    /** 水深 */
    private BigDecimal depth;

    /** 宽度 */
    private BigDecimal width;

    /** 弯曲半径 */
    private BigDecimal bendRadius;

    /** 通航等级 */
    private String navLevel;

    /** 有效期 */
    private String effectiveFrom;

    /** 有效期 */
    private String effectiveTo;

    /** 版本 */
    private String version;

    /** 审批状态 */
    private String approveStatus;

}
