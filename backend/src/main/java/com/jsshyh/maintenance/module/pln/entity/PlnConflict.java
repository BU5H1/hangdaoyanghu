package com.jsshyh.maintenance.module.pln.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 计划冲突检测
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pln_conflict")
public class PlnConflict extends BaseEntity {
    /** 检测批次 */
    private String checkBatch;

    /** 类型 */
    private String conflictType;

    /** 涉及计划 */
    private String planIds;

    /** 涉及任务 */
    private String taskIds;

    /** 冲突描述 */
    private String description;

    /** 冲突等级 */
    private String level;

    /** 调整建议 */
    private String suggest;

    /** 状态 */
    private String status;

}
