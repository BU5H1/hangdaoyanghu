package com.jsshyh.maintenance.module.enav.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 航道空间要素
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("enav_feature")
public class EnavFeature extends BaseEntity {
    /** 所属海图版本 */
    private Long chartId;

    /** CJ-52 要素编码 */
    private String featureCode;

    /** 航道线/航标/泊位/禁航区/水深点/岸线 */
    private String featureType;

    /** 要素名称 */
    private String featureName;

    /** 要素属性集 */
    private String attributes;

    /** 空间几何 */
    private String geom;

    /** 所属图层编码 */
    private String layerCode;

    /** 关联业务表 */
    private String bizTable;

    /** 关联业务主键 */
    private Long bizId;

}
