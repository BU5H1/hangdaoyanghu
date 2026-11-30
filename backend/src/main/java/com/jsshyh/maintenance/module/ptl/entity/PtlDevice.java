package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 巡查设备
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_device")
public class PtlDevice extends BaseEntity {
    /** device_code */
    private String deviceCode;

    /** 设备名称 */
    private String deviceName;

    /** 类型 */
    private String deviceType;

    /** 型号 */
    private String model;

    /** 序列号 */
    private String sn;

    /** 所属机构 */
    private Long orgId;

    /** 绑定人员 */
    private Long bindUserId;

    /** 投用时间 */
    private LocalDateTime useDate;

    /** 状态 */
    private String status;

    /** 维护记录 */
    private String maintRecord;

    /** 当前位置 */
    private BigDecimal lon;

    /** 当前位置 */
    private BigDecimal lat;

    /** 当前位置 */
    private BigDecimal geom;

}
