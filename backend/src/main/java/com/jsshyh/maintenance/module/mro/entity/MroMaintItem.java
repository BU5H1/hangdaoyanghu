package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 维保项目配置
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_maint_item")
public class MroMaintItem extends BaseEntity {
    /** 项目编号 */
    private String itemNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 设备ID */
    private Long deviceId;

    /** 设备名称 */
    private String deviceName;

    /** 项目名称 */
    private String itemName;

    /** 维保类型 */
    private String maintType;

    /** 周期类型 */
    private String cycleType;

    /** 周期值 */
    private BigDecimal cycleValue;

    /** 厂家建议周期 */
    private BigDecimal vendorCycle;

    /** 上次执行日期 */
    private LocalDate lastDate;

    /** 上次执行运行时长(h) */
    private BigDecimal lastRuntime;

    /** 责任班组 */
    private String dutyTeam;

    /** 标准工时(h) */
    private BigDecimal stdHours;

    /** 预估费用(元) */
    private BigDecimal estCost;

    /** 所需备件 */
    private String spareName;

    /** 建议周期 */
    private BigDecimal adviseCycle;

    /** 调整依据 */
    private String adviseReason;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
