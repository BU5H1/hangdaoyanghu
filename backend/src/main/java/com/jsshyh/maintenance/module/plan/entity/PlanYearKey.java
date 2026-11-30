package com.jsshyh.maintenance.module.plan.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 当年重点项目库
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("plan_year_key")
public class PlanYearKey extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 项目库名称 */
    private String libName;

    /** 项目年度 */
    private Integer year;

    /** 项目名称 */
    private String projectName;

    /** 建设单位 */
    private String buildUnit;

    /** 数量 */
    private Integer quantity;

    /** 项目类型 */
    private String projectType;

    /** 状态 */
    private String status;

    /** 来源项目库 */
    private Long sourceLibId;

}
