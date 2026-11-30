package com.jsshyh.maintenance.module.base.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 船闸管理区
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("biz_lock_area")
public class BizLockArea extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 船闸管理区名称 */
    private String name;

    /** 所属航道名称 */
    private String channelName;

    /** 船闸类型 */
    private String lockType;

    /** 闸室数量 */
    private Integer lockCount;

    /** 船闸等级 */
    private String lockLevel;

    /** 年通过量(万t) */
    private BigDecimal yearThroughput;

    /** 管理单位 */
    private String manageUnit;

    /** 经度 */
    private BigDecimal lng;

    /** 纬度 */
    private BigDecimal lat;

    /** 状态 */
    private String status;

}
