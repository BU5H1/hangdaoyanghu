package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 物资出库单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_outbound")
public class MatOutbound extends BaseEntity {
    /** 出库单号 */
    private String outboundNo;

    /** 关联领用单 */
    private String reqNo;

    /** 出库类型 */
    private String outboundType;

    /** 出库仓库 */
    private String warehouse;

    /** 领用人 */
    private String requisitioner;

    /** 领用单位 */
    private String reqOrg;

    /** 明细行数 */
    private Integer itemCount;

    /** 出库总量 */
    private BigDecimal totalQty;

    /** 出库金额(元) */
    private BigDecimal totalAmount;

    /** 应急标记 */
    private String emergencyFlag;

    /** 签收状态 */
    private String signStatus;

    /** 签收人 */
    private String signer;

    /** 签收时间 */
    private LocalDateTime signAt;

    /** 出库时间 */
    private LocalDateTime issuedAt;

    /** 出库人 */
    private String operator;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
