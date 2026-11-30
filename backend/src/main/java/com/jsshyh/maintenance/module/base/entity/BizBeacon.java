package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 航标基础信息
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_beacon")
public class BizBeacon extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 航标编号 */
    private String beaconNo;

    /** 航标名称 */
    private String name;

    /** 标志大类 */
    private String markerClass;

    /** 航道名称 */
    private String channelName;

    /** 所属航段名称 */
    private String sectionName;

    /** 航道类型 */
    private String channelType;

    /** 岸别 */
    private String bank;

    /** 航标分类 */
    private String category;

    /** 航标类型 */
    private String beaconType;

    /** 里程桩号 */
    private String mileage;

    /** 维护单位 */
    private String maintainUnit;

    /** 所在行政区划 */
    private String district;

    /** 航标权属 */
    private String ownership;

    /** 设标时间 */
    private LocalDate establishDate;

    /** 最近改造时间 */
    private LocalDate rebuildDate;

    /** 是否配置遥测装置 */
    private String hasTelemetry;

    /** 航标遥测号码 */
    private String telemetryNo;

    /** 标志结构 */
    private String structure;

    /** 是否专用标 */
    private String isSpecial;

    /** 是否昼夜标 */
    private String isNight;

    /** 灯质 */
    private String lightQuality;

    /** 灯质颜色 */
    private String lightColor;

    /** 射程(海里) */
    private BigDecimal lightRange;

    /** 闪光周期(s) */
    private String lightPeriod;

    /** 终端厂商 */
    private String vendor;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 航标图片 */
    private String imageUrl;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
