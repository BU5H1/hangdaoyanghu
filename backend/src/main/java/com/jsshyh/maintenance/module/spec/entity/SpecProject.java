package com.jsshyh.maintenance.module.spec.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 专项养护项目
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("spec_project")
public class SpecProject extends BaseEntity {
    /** 管理单位ID */
    private Long unitId;

    /** 管理单位 */
    private String unitName;

    /** 计划名称 */
    private String planName;

    /** 项目名称 */
    private String name;

    /** 工程年度 */
    private Integer year;

    /** 是否省专项 */
    private String isProvince;

    /** 项目类型 */
    private String projectType;

    /** 项目类别 */
    private String projectCategory;

    /** 建设单位 */
    private String buildUnit;

    /** 立项时间 */
    private LocalDate establishDate;

    /** 招标时间 */
    private LocalDate tenderDate;

    /** 施工单位 */
    private String constructUnit;

    /** 监理单位 */
    private String superviseUnit;

    /** 开工时间 */
    private LocalDate startDate;

    /** 完工时间 */
    private LocalDate endDate;

    /** 核验(竣工验收)时间 */
    private LocalDate acceptDate;

    /** 工程概况 */
    private String overview;

    /** 项目预算(万元) */
    private BigDecimal budget;

    /** 合同金额(万元) */
    private BigDecimal contractAmount;

    /** 施工图预算(万元) */
    private BigDecimal drawingBudget;

    /** 决算金额(万元) */
    private BigDecimal settleAmount;

    /** 结余金额(万元) */
    private BigDecimal balanceAmount;

    /** 累计支付(万元) */
    private BigDecimal paidAmount;

    /** 项目附件 */
    private String attachment;

    /** 工程节点 */
    private String nodeStatus;

    /** 项目状态 */
    private String status;

}
