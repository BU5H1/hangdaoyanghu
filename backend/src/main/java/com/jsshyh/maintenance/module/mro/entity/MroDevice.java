package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 船舶设备档案
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_device")
public class MroDevice extends BaseEntity {
    /** 设备编号 */
    private String deviceNo;

    /** 所属船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 管理单位 */
    private String unitName;

    /** 设备系统 */
    private String deviceSystem;

    /** 设备名称 */
    private String deviceName;

    /** 型号规格 */
    private String modelSpec;

    /** 生产厂家 */
    private String manufacturer;

    /** 出厂日期 */
    private LocalDate factoryDate;

    /** 投用日期 */
    private LocalDate useDate;

    /** 额定参数 */
    private String ratedParam;

    /** 设计寿命 */
    private BigDecimal designLife;

    /** 寿命单位 */
    private String lifeUnit;

    /** 累计运行时长(h) */
    private BigDecimal totalRuntime;

    /** 厂家建议维保周期 */
    private BigDecimal maintainCycle;

    /** 周期单位 */
    private String cycleUnit;

    /** 当前状态 */
    private String status;

    /** 技术资料 */
    private String docNo;

    /** 备注 */
    private String remark;

}
