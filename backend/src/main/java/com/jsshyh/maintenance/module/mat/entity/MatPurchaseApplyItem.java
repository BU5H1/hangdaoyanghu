package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 采购申请明细
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_purchase_apply_item")
public class MatPurchaseApplyItem extends BaseEntity {
    /** 申请单号 */
    private String applyNo;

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

    /** 参考单价(元) */
    private BigDecimal refPrice;

    /** 预计金额(元) */
    private BigDecimal amount;

    /** 累计到货数量 */
    private BigDecimal arriveQty;

    /** 用途说明 */
    private String purpose;

}
