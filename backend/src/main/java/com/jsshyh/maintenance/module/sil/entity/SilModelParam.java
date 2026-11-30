package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 模型率定参数
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_model_param")
public class SilModelParam extends BaseEntity {
    /** model_id */
    private Long modelId;

    /** 参数名 */
    private String paramName;

    /** 参数值 */
    private String paramValue;

    /** 单位 */
    private String unit;

    /** 率定周期 */
    private BigDecimal calibPeriod;

    /** 率定人 */
    private BigDecimal calibBy;

}
