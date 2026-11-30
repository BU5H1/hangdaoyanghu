package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 物资成本统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_cost_stat")
public class MatCostStat extends BaseEntity {
    /** 统计周期 */
    private String period;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 一级分类 */
    private String cat1;

    /** 领用单位 */
    private String orgName;

    /** 采购成本(元) */
    private BigDecimal purchaseCost;

    /** 消耗成本(元) */
    private BigDecimal consumeCost;

    /** 库存持有成本(元) */
    private BigDecimal holdingCost;

    /** 废弃成本(元) */
    private BigDecimal scrapCost;

    /** 全生命周期成本(元) */
    private BigDecimal lifeCycleCost;

    /** 单位使用成本(元) */
    private BigDecimal unitUseCost;

    /** 快照时间 */
    private LocalDateTime snapshotAt;

    /** 状态 */
    private String status;

}
