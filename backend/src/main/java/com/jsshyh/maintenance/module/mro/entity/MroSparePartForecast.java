package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 备件消耗预测
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_spare_part_forecast")
public class MroSparePartForecast extends BaseEntity {
    /** 预测编号 */
    private String forecastNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 备件名称 */
    private String partName;

    /** 规格 */
    private String partSpec;

    /** 所属设备 */
    private String deviceSystem;

    /** 备件类型 */
    private String partType;

    /** 预测周期 */
    private String forecastPeriod;

    /** 历史消耗量 */
    private BigDecimal historyQty;

    /** 预测需求量 */
    private BigDecimal forecastQty;

    /** 单位 */
    private String qtyUnit;

    /** 更换节点 */
    private LocalDate replaceNode;

    /** 置信度 */
    private String confidence;

    /** 当前库存 */
    private BigDecimal stockQty;

    /** 建议采购量 */
    private BigDecimal suggestQty;

    /** 模型版本 */
    private String modelVersion;

    /** 生成时间 */
    private LocalDateTime genTime;

    /** 确认状态 */
    private String confirmStatus;

    /** 忽略原因 */
    private String ignoreReason;

    /** 备注 */
    private String remark;

}
