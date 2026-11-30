package com.jsshyh.maintenance.module.sys.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 审批实例
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_approval_instance")
public class SysApprovalInstance extends BaseEntity {
    /** flow_id */
    private Long flowId;

    /** 业务类型 */
    private String bizType;

    /** 业务主键 */
    private Long bizId;

    /** 标题 */
    private String title;

    /** 申请人 */
    private Long applicantId;

    /** 申请机构 */
    private Long applyOrgId;

    /** 状态 */
    private String status;

    /** 当前节点 */
    private BigDecimal currentNode;

    /** submit_at */
    private String submitAt;

    /** finish_at */
    private String finishAt;

}
