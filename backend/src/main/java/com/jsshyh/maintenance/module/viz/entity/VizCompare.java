package com.jsshyh.maintenance.module.viz.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 历年变化对比
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("viz_compare")
public class VizCompare extends BaseEntity {
    /** 类型 */
    private String compareType;

    /** 对比期 */
    private String periodA;

    /** 对比期 */
    private String periodB;

    /** 对比结果 */
    private String resultJson;

    /** 分析范围 */
    private String geomArea;

}
