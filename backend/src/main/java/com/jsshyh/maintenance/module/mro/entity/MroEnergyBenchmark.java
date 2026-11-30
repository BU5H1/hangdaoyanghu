package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 能耗标杆
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_energy_benchmark")
public class MroEnergyBenchmark extends BaseEntity {
    /** 标杆编号 */
    private String benchmarkNo;

    /** 船型 */
    private String shipType;

    /** 作业类型 */
    private String workType;

    /** 周期 */
    private String period;

    /** 年度 */
    private Integer statYear;

    /** 标杆值 */
    private BigDecimal benchmarkValue;

    /** 计量单位 */
    private String unit;

    /** 标杆来源 */
    private String source;

    /** 生效时间 */
    private LocalDate effectiveDate;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
