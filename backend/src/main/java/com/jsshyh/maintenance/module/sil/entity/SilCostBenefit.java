package com.jsshyh.maintenance.module.sil.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 降本增效评估
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sil_cost_benefit")
public class SilCostBenefit extends BaseEntity {
    /** 周期 */
    private String period;

    /** 关联养护工程 */
    private Long projectId;

    /** 养护成本 */
    private BigDecimal maintCost;

    /** 节约工期 */
    private String savedDays;

    /** 效率提升 */
    private BigDecimal efficiencyGain;

    /** 减少疏浚量 */
    private BigDecimal reducedDredgeVolume;

    /** 效益金额 */
    private BigDecimal benefitAmount;

    /** 评估报告 */
    private Long reportFileId;

}
