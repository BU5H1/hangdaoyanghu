package com.jsshyh.maintenance.module.mro.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 安全检查项
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mro_safety_check_item")
public class MroSafetyCheckItem extends BaseEntity {
    /** 检查单ID */
    private Long checkId;

    /** 检查单号 */
    private String checkNo;

    /** 船舶ID */
    private Long shipId;

    /** 船名 */
    private String shipName;

    /** 检查项名称 */
    private String itemName;

    /** 关联隐患ID */
    private Long hazardId;

    /** 关联隐患 */
    private String hazardName;

    /** 检查结果 */
    private String checkResult;

    /** 问题描述 */
    private String issueDesc;

    /** 风险等级 */
    private String riskLevel;

    /** 整改期限 */
    private LocalDate rectifyDeadline;

    /** 整改责任人 */
    private String rectifyOwner;

    /** 是否逾期 */
    private String overdueFlag;

    /** 整改结果 */
    private String rectifyResult;

    /** 整改完成日期 */
    private LocalDate rectifyDate;

    /** 复查结果 */
    private String recheckResult;

    /** 复查人 */
    private String rechecker;

    /** 复查时间 */
    private LocalDateTime recheckAt;

    /** 检查项状态 */
    private String itemStatus;

    /** 备注 */
    private String remark;

}
