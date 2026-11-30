package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 物资分类
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_category")
public class MatCategory extends BaseEntity {
    /** 分类编码 */
    private String categoryCode;

    /** 分类名称 */
    private String categoryName;

    /** 上级分类编码 */
    private String parentCode;

    /** 层级 */
    private Integer level;

    /** 状态 */
    private String status;

    /** 排序 */
    private Integer sortNo;

    /** 备注 */
    private String remark;

}
