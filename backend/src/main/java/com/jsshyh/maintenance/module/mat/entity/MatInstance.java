package com.jsshyh.maintenance.module.mat.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 物资实例身份码
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mat_instance")
public class MatInstance extends BaseEntity {
    /** 身份码 */
    private String instanceCode;

    /** 物资编码 */
    private String materialCode;

    /** 物资名称 */
    private String materialName;

    /** 规格型号 */
    private String specModel;

    /** 入库批次 */
    private String batchNo;

    /** 存放仓库 */
    private String warehouse;

    /** 库位 */
    private String location;

    /** 实例状态 */
    private String status;

    /** 当前持有人 */
    private String holder;

    /** 持有人单位 */
    private String holderOrg;

    /** 发放日期 */
    private LocalDate grantDate;

    /** 归还日期 */
    private LocalDate returnDate;

    /** 核销单号 */
    private String writeoffNo;

    /** 标签已打印 */
    private String labelPrinted;

}
