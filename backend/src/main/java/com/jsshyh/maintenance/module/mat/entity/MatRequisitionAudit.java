package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 领用审核留痕
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_requisition_audit")
public class MatRequisitionAudit extends BaseEntity {
    /** 领用单号 */
    private String reqNo;

    /** 审批节点 */
    private String nodeName;

    /** 操作人 */
    private String auditor;

    /** 岗位 */
    private String postName;

    /** 审核结果 */
    private String auditResult;

    /** 审核意见 */
    private String auditOpinion;

    /** 修改前数量 */
    private BigDecimal beforeQty;

    /** 修改后数量 */
    private BigDecimal afterQty;

    /** 节点耗时(h) */
    private BigDecimal costHours;

    /** 操作时间 */
    private LocalDateTime auditAt;

}
