package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;

/**
 * 安全检查单
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_safety_check")
public class MroSafetyCheck extends BaseEntity {
    /** 检查单号 */
    private String checkNo;

    /** 受检船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 船舶编码 */
    private String vesselNo;

    /** 船型 */
    private String vesselType;

    /** 管理单位 */
    private String unitName;

    /** 检查类型 */
    private String checkType;

    /** 检查日期 */
    private LocalDate checkDate;

    /** 检查机构 */
    private String checkOrg;

    /** 检查人员 */
    private String checkers;

    /** 标准依据 */
    private String standardRef;

    /** 检查项数 */
    private Integer totalItems;

    /** 合格项数 */
    private Integer passItems;

    /** 问题数 */
    private Integer issueCount;

    /** 高风险问题数 */
    private Integer highRiskCount;

    /** 检查结论 */
    private String conclusion;

    /** 状态 */
    private String status;

    /** 逾期天数 */
    private Integer overdueDays;

    /** 重复检查 */
    private String duplicateFlag;

    /** 闭环日期 */
    private LocalDate closeDate;

    /** 附件 */
    private String attachment;

    /** 备注 */
    private String remark;

}
