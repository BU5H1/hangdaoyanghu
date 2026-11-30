package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 物资入库单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_inbound")
public class MatInbound extends BaseEntity {
    /** 入库单号 */
    private String inboundNo;

    /** 入库类型 */
    private String inboundType;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 规格型号 */
    private String specModel;

    /** 批次码 */
    private String batchNo;

    /** 入库数量 */
    private BigDecimal qty;

    /** 计量单位 */
    private String unit;

    /** 入库单价(元) */
    private BigDecimal unitPrice;

    /** 入库金额(元) */
    private BigDecimal amount;

    /** 生产厂家 */
    private String manufacturer;

    /** 生产日期 */
    private LocalDate produceDate;

    /** 有效期至 */
    private LocalDate expiryDate;

    /** 仓库 */
    private String warehouse;

    /** 库位 */
    private String location;

    /** 采购单号 */
    private String purchaseNo;

    /** 供应商 */
    private String supplier;

    /** 入库时间 */
    private LocalDateTime inboundAt;

    /** 经办人 */
    private String operator;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
