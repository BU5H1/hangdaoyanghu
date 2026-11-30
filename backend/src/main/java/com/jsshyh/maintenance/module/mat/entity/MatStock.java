package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存台账
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_stock")
public class MatStock extends BaseEntity {
    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 仓库 */
    private String warehouse;

    /** 库位 */
    private String location;

    /** 批次码 */
    private String batchNo;

    /** 现存量 */
    private BigDecimal qtyOnHand;

    /** 锁定量 */
    private BigDecimal qtyLocked;

    /** 可用量 */
    private BigDecimal qtyAvailable;

    /** 账面单价(元) */
    private BigDecimal bookPrice;

    /** 账面金额(元) */
    private BigDecimal bookAmount;

    /** 库龄(天) */
    private Integer stockAgeDays;

    /** 最近入库时间 */
    private LocalDateTime lastInAt;

    /** 最近出库时间 */
    private LocalDateTime lastOutAt;

}
