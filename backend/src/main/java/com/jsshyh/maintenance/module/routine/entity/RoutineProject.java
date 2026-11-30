package com.jsshyh.maintenance.module.routine.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 例行养护项目
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("routine_project")
public class RoutineProject extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 项目名称 */
    private String name;

    /** 年份 */
    private Integer year;

    /** 项目类型 */
    private String projectType;

    /** 建设单位 */
    private String buildUnit;

    /** 合同金额(万) */
    private BigDecimal contractAmount;

    /** 工程节点 */
    private String nodeStatus;

    /** 项目状态 */
    private String status;

}
