package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 领用申请明细
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_requisition_item")
public class MatRequisitionItem extends BaseEntity {
    /** 领用单号 */
    private String reqNo;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 规格型号 */
    private String specModel;

    /** 计量单位 */
    private String unit;

    /** 申请数量 */
    private BigDecimal applyQty;

    /** 核准数量 */
    private BigDecimal approvedQty;

    /** 实发数量 */
    private BigDecimal issuedQty;

    /** 使用位置 */
    private String useLocation;

    /** 预计使用时间 */
    private LocalDate expectUseDate;

}
