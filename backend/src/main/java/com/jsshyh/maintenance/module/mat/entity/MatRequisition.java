package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 领用申请单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_requisition")
public class MatRequisition extends BaseEntity {
    /** 领用单号 */
    private String reqNo;

    /** 领用单位 */
    private String reqOrg;

    /** 领用人 */
    private String requisitioner;

    /** 实际使用人 */
    private String realUser;

    /** 用途类型 */
    private String useType;

    /** 用途说明 */
    private String useDesc;

    /** 关联养护任务/工单 */
    private String planTaskNo;

    /** 明细行数 */
    private Integer itemCount;

    /** 申请总量 */
    private BigDecimal totalQty;

    /** 批准总量 */
    private BigDecimal approvedQty;

    /** 已出库量 */
    private BigDecimal issuedQty;

    /** 期望领用日期 */
    private LocalDate expectDate;

    /** 应急领用 */
    private String emergencyFlag;

    /** 状态 */
    private String status;

    /** 申请日期 */
    private LocalDate applyDate;

    /** 完成日期 */
    private LocalDate finishDate;

    /** 备注 */
    private String remark;

}
