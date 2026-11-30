package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 物资批次
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_batch")
public class MatBatch extends BaseEntity {
    /** 批次码 */
    private String batchNo;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 规格型号 */
    private String specModel;

    /** 生产厂家 */
    private String manufacturer;

    /** 生产日期 */
    private LocalDate produceDate;

    /** 有效期至 */
    private LocalDate expiryDate;

    /** 入库数量 */
    private BigDecimal qtyIn;

    /** 批次余量 */
    private BigDecimal qtyLeft;

    /** 存放仓库 */
    private String warehouse;

    /** 库位 */
    private String location;

    /** 来源入库单 */
    private String inboundNo;

    /** 批次状态 */
    private String status;

}
