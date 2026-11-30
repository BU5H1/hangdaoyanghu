package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 航道信息
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_channel")
public class BizChannel extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 市级单位 */
    private String cityUnit;

    /** 县级单位 */
    private String countyUnit;

    /** 航道名称 */
    private String name;

    /** 航道编码 */
    private String code;

    /** 航道类型 */
    private String channelType;

    /** 航道现状等级 */
    private String levelNow;

    /** 航道规划等级 */
    private String levelPlan;

    /** 航道总里程(km) */
    private BigDecimal totalMileage;

    /** 航道面宽(m) */
    private BigDecimal surfaceWidth;

    /** 航道底宽(m) */
    private BigDecimal bottomWidth;

    /** 最低通航水位(m) */
    private BigDecimal minNavWaterLevel;

    /** 最高通航水位(m) */
    private BigDecimal maxNavWaterLevel;

    /** 航道起点 */
    private String startPoint;

    /** 航道终点 */
    private String endPoint;

    /** 是否跨省 */
    private String crossProvince;

    /** 途经城市 */
    private String throughCities;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
