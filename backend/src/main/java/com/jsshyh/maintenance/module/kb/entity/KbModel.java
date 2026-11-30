package com.jsshyh.maintenance.module.kb.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 行标博物馆
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("kb_model")
public class KbModel extends BaseEntity {
    /** 模型名称 */
    private String name;

    /** 模型类型 */
    private String modelType;

    /** 标准编号 */
    private String standardNo;

    /** 规格 */
    private String spec;

    /** 材质 */
    private String material;

    /** 模型图 */
    private String imageUrl;

    /** 3D模型地址 */
    private String modelUrl;

    /** 说明 */
    private String intro;

}
