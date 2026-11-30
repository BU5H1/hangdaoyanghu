package com.jsshyh.maintenance.module.pln.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 养护排班
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pln_schedule")
public class PlnSchedule extends BaseEntity {
    /** task_id */
    private Long taskId;

    /** ship_id */
    private Long shipId;

    /** 作业人员 */
    private String crewIds;

    /** 设备器材 */
    private String deviceIds;

    /** 作业时段 */
    private String startTime;

    /** 作业时段 */
    private String endTime;

    /** 作业区域 */
    private BigDecimal workArea;

    /** 是否冲突 */
    private String conflictFlag;

    /** 冲突原因 */
    private String conflictReason;

    /** 状态 */
    private String status;

}
