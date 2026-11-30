package com.jsshyh.maintenance.module.em.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 备品库存
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("em_spare")
public class EmSpare extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 备品名称 */
    private String name;

    /** 备品类型 */
    private String spareType;

    /** 规格型号 */
    private String spec;

    /** 库存数量 */
    private Integer quantity;

    /** 单位 */
    private String unit;

    /** 预警数量 */
    private Integer warnQuantity;

    /** 存放地点 */
    private String location;

}
