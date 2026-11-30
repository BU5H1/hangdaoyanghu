package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 采购申请单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_purchase_apply")
public class MatPurchaseApply extends BaseEntity {
    /** 申请单号 */
    private String applyNo;

    /** 申请单位 */
    private String applyOrg;

    /** 申请人 */
    private String applicant;

    /** 事由类型 */
    private String reasonType;

    /** 申请事由 */
    private String reason;

    /** 关联养护计划/工单 */
    private String planTaskNo;

    /** 需求到货日期 */
    private LocalDate expectDate;

    /** 明细行数 */
    private Integer itemCount;

    /** 预计金额(元) */
    private BigDecimal totalAmount;

    /** 批准金额(元) */
    private BigDecimal approvedAmount;

    /** 建议供应商 */
    private String supplierSuggest;

    /** 到货率(%) */
    private BigDecimal arriveRate;

    /** 状态 */
    private String status;

    /** 申请日期 */
    private LocalDate applyDate;

    /** 完成日期 */
    private LocalDate finishDate;

    /** 备注 */
    private String remark;

}
