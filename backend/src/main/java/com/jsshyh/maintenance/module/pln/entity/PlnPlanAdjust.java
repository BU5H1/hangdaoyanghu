package com.jsshyh.maintenance.module.pln.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 计划审批调整
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pln_plan_adjust")
public class PlnPlanAdjust extends BaseEntity {
    /** plan_id */
    private Long planId;

    /** 类型 */
    private String adjustType;

    /** JSON */
    private String beforeSnapshot;

    /** JSON */
    private String afterSnapshot;

    /** 原因 */
    private String reason;

    /** 申请人 */
    private String applyBy;

    /** 审批实例 */
    private Long approvalInstanceId;

    /** 调整时间 */
    private LocalDateTime adjustAt;

    /** 状态 */
    private String status;

}
