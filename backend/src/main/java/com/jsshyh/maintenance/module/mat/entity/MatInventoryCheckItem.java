package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

/**
 * 盘点明细
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_inventory_check_item")
public class MatInventoryCheckItem extends BaseEntity {
    /** 盘点单号 */
    private String checkNo;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 批次码 */
    private String batchNo;

    /** 账面数量 */
    private BigDecimal bookQty;

    /** 实盘数量 */
    private BigDecimal actualQty;

    /** 差异数量 */
    private BigDecimal diffQty;

    /** 差异原因 */
    private String diffType;

    /** 差异说明 */
    private String diffReason;

}
