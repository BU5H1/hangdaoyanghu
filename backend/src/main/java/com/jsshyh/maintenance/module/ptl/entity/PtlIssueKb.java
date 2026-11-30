package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 巡查问题库
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_issue_kb")
public class PtlIssueKb extends BaseEntity {
    /** 问题分类 */
    private String issueCategory;

    /** 标准描述 */
    private String issueDesc;

    /** 等级 */
    private String level;

    /** 处置措施 */
    private String disposeMeasure;

    /** 责任单位 */
    private Long respOrgId;

    /** 典型案例 */
    private String typicalCase;

    /** 版本 */
    private String version;

}
