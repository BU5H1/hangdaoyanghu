package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 消耗核销单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_consume_writeoff")
public class MatConsumeWriteoff extends BaseEntity {
    /** 核销单号 */
    private String writeoffNo;

    /** 核销类型 */
    private String writeoffType;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 批次码 */
    private String batchNo;

    /** 身份码 */
    private String instanceCode;

    /** 核销数量 */
    private BigDecimal qty;

    /** 核销金额(元) */
    private BigDecimal amount;

    /** 核销原因 */
    private String reason;

    /** 证据材料 */
    private String evidence;

    /** 关联领用单 */
    private String reqNo;

    /** 关联出库单 */
    private String outboundNo;

    /** 提交人 */
    private String applyBy;

    /** 审核人 */
    private String auditBy;

    /** 确认人 */
    private String confirmBy;

    /** 确认时间 */
    private LocalDateTime confirmAt;

    /** 是否红冲 */
    private String redFlag;

    /** 状态 */
    private String status;

}
