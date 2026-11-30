package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 挖泥作业统计
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_dredge_efficiency")
public class MroDredgeEfficiency extends BaseEntity {
    /** 统计编号 */
    private String statNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 关联养护任务 */
    private String taskName;

    /** 统计日期 */
    private LocalDate statDate;

    /** 班次 */
    private String shift;

    /** 施工时长(h) */
    private BigDecimal workHours;

    /** 运转时间(h) */
    private BigDecimal runningHours;

    /** 停工等待时间(h) */
    private BigDecimal standbyHours;

    /** 有效挖方量(m³) */
    private BigDecimal volume;

    /** 燃油消耗(L) */
    private BigDecimal fuelQty;

    /** 电力消耗(kWh) */
    private BigDecimal powerQty;

    /** 燃油单价(元/L) */
    private BigDecimal fuelPrice;

    /** 电价(元/kWh) */
    private BigDecimal powerPrice;

    /** 时间利用率(%) */
    private BigDecimal timeUtil;

    /** 停工率(%) */
    private BigDecimal stopRate;

    /** 小时生产率(m³/h) */
    private BigDecimal hourProductivity;

    /** 生产效率(m³/h) */
    private BigDecimal productivity;

    /** 船产率(m³/天) */
    private BigDecimal shipProductivity;

    /** 单位能耗(kgce/m³) */
    private BigDecimal unitEnergy;

    /** 成本(元) */
    private BigDecimal cost;

    /** 效率等级 */
    private String efficiencyLevel;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
