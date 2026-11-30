package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 船舶能耗记录
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_energy")
public class MroEnergy extends BaseEntity {
    /** 记录编号 */
    private String recordNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 统计日期 */
    private LocalDate statDate;

    /** 航次 */
    private String voyageNo;

    /** 作业类型 */
    private String workType;

    /** 燃油类型 */
    private String fuelType;

    /** 燃油消耗(L) */
    private BigDecimal fuelQty;

    /** 电耗(kWh) */
    private BigDecimal powerQty;

    /** 燃油单价(元/L) */
    private BigDecimal fuelPrice;

    /** 电价(元/kWh) */
    private BigDecimal powerPrice;

    /** 航行里程(nm) */
    private BigDecimal voyageDistance;

    /** 作业时长(h) */
    private BigDecimal workHours;

    /** 作业量(m³) */
    private BigDecimal workVolume;

    /** 综合能耗(kgce) */
    private BigDecimal energyTotal;

    /** 航行单耗(L/n mile) */
    private BigDecimal navigateUnit;

    /** 方量单耗(L/m³) */
    private BigDecimal volumeUnit;

    /** 数据来源 */
    private String dataSource;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
