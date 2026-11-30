package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 库存盘点单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_inventory_check")
public class MatInventoryCheck extends BaseEntity {
    /** 盘点单号 */
    private String checkNo;

    /** 盘点仓库 */
    private String warehouse;

    /** 盘点日期 */
    private LocalDate checkDate;

    /** 盘点类型 */
    private String checkType;

    /** 盘点人 */
    private String checker;

    /** 品规数 */
    private Integer itemCount;

    /** 账面总数量 */
    private BigDecimal bookTotal;

    /** 实盘总数量 */
    private BigDecimal actualTotal;

    /** 差异总数量 */
    private BigDecimal diffTotal;

    /** 状态 */
    private String status;

    /** 确认时间 */
    private LocalDateTime confirmAt;

    /** 备注 */
    private String remark;

}
