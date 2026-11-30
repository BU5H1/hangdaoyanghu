package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 物资品规档案
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_material")
public class MatMaterial extends BaseEntity {
    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 规格型号 */
    private String specModel;

    /** 计量单位 */
    private String unit;

    /** 一级分类 */
    private String cat1;

    /** 二级分类 */
    private String cat2;

    /** 管理粒度 */
    private String manageGranularity;

    /** 有效期管理 */
    private String expiryManage;

    /** ABC分类 */
    private String abcClass;

    /** 安全库存 */
    private BigDecimal safetyStock;

    /** 参考单价(元) */
    private BigDecimal refPrice;

    /** 默认仓库 */
    private String warehouse;

    /** 默认库位 */
    private String location;

    /** 默认供应商 */
    private String defaultSupplier;

    /** 生产厂家 */
    private String manufacturer;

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

    /** 最近入库日期 */
    private LocalDate lastInDate;

    /** 最近领用日期 */
    private LocalDate lastOutDate;

    /** 预警标识 */
    private String alertFlag;

    /** 状态 */
    private String status;

    /** 备注 */
    private String remark;

}
