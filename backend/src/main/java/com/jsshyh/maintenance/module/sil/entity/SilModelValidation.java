package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 模型验证
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_model_validation")
public class SilModelValidation extends BaseEntity {
    /** model_id */
    private Long modelId;

    /** 验证期 */
    private String validatePeriod;

    /** 实测数据来源 */
    private String observedRef;

    /** 平均绝对误差 */
    private String mae;

    /** 均方根误差 */
    private String rmse;

    /** 精度 */
    private String accuracy;

    /** 验证结论 */
    private String conclusion;

    /** 验证时间 */
    private LocalDateTime validateAt;

}
