package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 水上服务区
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_service_area")
public class BizServiceArea extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 水上服务区名称 */
    private String name;

    /** 所在行政区划 */
    private String district;

    /** 所属航道名称 */
    private String channelName;

    /** 所属航段名称 */
    private String sectionName;

    /** 航道类型 */
    private String channelType;

    /** 岸别 */
    private String bank;

    /** 服务区类型 */
    private String serviceType;

    /** 服务功能 */
    private String serviceFunction;

    /** 泊位数 */
    private Integer berthCount;

    /** 岸线长度(m) */
    private BigDecimal shorelineLength;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 图片 */
    private String imageUrl;

    /** 状态 */
    private String status;

}
