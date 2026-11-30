package com.jsshyh.maintenance.module.pln.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 养护生产任务
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pln_task")
public class PlnTask extends BaseEntity {
    /** task_no */
    private String taskNo;

    /** plan_id */
    private Long planId;

    /** plan_item_id */
    private Long planItemId;

    /** 任务名称 */
    private String taskName;

    /** 类型 */
    private String taskType;

    /** 作业内容 */
    private String workContent;

    /** 作业范围 */
    private String workScope;

    /** segment_id */
    private Long segmentId;

    /** 工程量 */
    private String engineeringQty;

    /** 完成时限 */
    private String deadline;

    /** 责任机构 */
    private Long respOrgId;

    /** 责任人 */
    private Long respPersonId;

    /** JSON 资源配置 */
    private String resourceConfig;

    /** 来源 */
    private String source;

    /** 状态 */
    private String status;

}
