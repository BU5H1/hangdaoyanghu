package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存流水
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_stock_flow")
public class MatStockFlow extends BaseEntity {
    /** 流水号 */
    private String flowNo;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 批次码 */
    private String batchNo;

    /** 身份码 */
    private String instanceCode;

    /** 变动类型 */
    private String changeType;

    /** 变动数量 */
    private BigDecimal changeQty;

    /** 变动前数量 */
    private BigDecimal qtyBefore;

    /** 变动后数量 */
    private BigDecimal qtyAfter;

    /** 关联单据号 */
    private String billNo;

    /** 仓库 */
    private String warehouse;

    /** 操作人 */
    private String operator;

    /** 操作时间 */
    private LocalDateTime opAt;

    /** 备注 */
    private String remark;

}
