package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 信号标志
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_signal")
public class BizSignal extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 信号标志名称 */
    private String name;

    /** 航道名称 */
    private String channelName;

    /** 所属航段名称 */
    private String sectionName;

    /** 岸别 */
    private String bank;

    /** 信号标志类型 */
    private String signalType;

    /** 里程桩号 */
    private String mileage;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 状态 */
    private String status;

}
