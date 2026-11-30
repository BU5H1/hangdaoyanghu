package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 物资需求预测
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_demand_forecast")
public class MatDemandForecast extends BaseEntity {
    /** 预测编号 */
    private String forecastNo;

    /** 预测周期 */
    private String forecastPeriod;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 一级分类 */
    private String cat1;

    /** 历史月均消耗 */
    private BigDecimal historyAvg;

    /** 季节因子 */
    private BigDecimal seasonFactor;

    /** 计划驱动量 */
    private BigDecimal planQty;

    /** 预测需求量 */
    private BigDecimal forecastQty;

    /** 预测下限 */
    private BigDecimal lowerQty;

    /** 预测上限 */
    private BigDecimal upperQty;

    /** 安全库存 */
    private BigDecimal safetyStock;

    /** 可用量 */
    private BigDecimal availableQty;

    /** 在途采购量 */
    private BigDecimal onwayQty;

    /** 建议采购量 */
    private BigDecimal suggestQty;

    /** 人工调整值 */
    private BigDecimal manualQty;

    /** 调整原因 */
    private String adjustReason;

    /** 模型版本 */
    private String modelVersion;

    /** 数据完备性 */
    private String dataStatus;

    /** 状态 */
    private String status;

    /** 生成时间 */
    private LocalDateTime generatedAt;

}
