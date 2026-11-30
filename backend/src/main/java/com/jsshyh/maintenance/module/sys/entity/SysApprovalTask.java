package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 审批节点任务
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_approval_task")
public class SysApprovalTask extends BaseEntity {
    /** instance_id */
    private Long instanceId;

    /** 节点编码 */
    private String nodeCode;

    /** 节点名称 */
    private String nodeName;

    /** 审批人 */
    private Long assigneeId;

    /** 动作 */
    private String action;

    /** 意见 */
    private String opinion;

    /** 附件 */
    private String attachmentIds;

    /** 时限 */
    private String deadline;

    /** 处理时间 */
    private LocalDateTime handledAt;

}
