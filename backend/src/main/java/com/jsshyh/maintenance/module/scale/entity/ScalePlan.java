package com.jsshyh.maintenance.module.scale.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 航道养护计划尺度
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("scale_plan")
public class ScalePlan extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 计划名称 */
    private String name;

    /** 计划年份 */
    private Integer year;

    /** 填报部门 */
    private String reportDept;

    /** 填报时间 */
    private LocalDateTime reportTime;

    /** 审核状态 */
    private String auditStatus;

    /** 上报状态 */
    private String reportStatus;

    /** 审核人 */
    private String auditUser;

    /** 审核时间 */
    private LocalDateTime auditTime;

}
