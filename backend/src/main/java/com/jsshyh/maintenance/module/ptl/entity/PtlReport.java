package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

/**
 * 巡查报告
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_report")
public class PtlReport extends BaseEntity {
    /** report_no */
    private String reportNo;

    /** record_id */
    private Long recordId;

    /** plan_id */
    private Long planId;

    /** 报告周期 */
    private String period;

    /** 总结 */
    private String summary;

    /** JSON 隐患统计 */
    private String issueStat;

    /** JSON 处置统计 */
    private String disposeStat;

    /** TEXT 报告正文 */
    private String content;

    /** 报告文件 */
    private Long fileId;

    /** 生成时间 */
    private LocalDateTime reportAt;

    /** 生成人 */
    private String reportBy;

    /** 盖章状态 */
    private String sealStatus;

}
