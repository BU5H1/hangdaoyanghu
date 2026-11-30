package com.jsshyh.maintenance.module.ptl.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.jsshyh.maintenance.common.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 巡查问题事件
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ptl_issue")
public class PtlIssue extends BaseEntity {
    /** 问题编号 */
    private String issueNo;

    /** 所属巡查记录 */
    private Long recordId;

    /** pc/mobile/auto */
    private String source;

    /** 隐患/异常/碍航物/浅点/设施损坏 */
    private String issueType;

    /** 一般/较重/严重 */
    private String issueLevel;

    /** 问题描述 */
    private String issueDesc;

    /** 位置 */
    private BigDecimal lon;

    /** 位置 */
    private BigDecimal lat;

    /** 空间点 */
    private String geom;

    /** 现场影像 */
    private String imageIds;

    /** 上报时间 */
    private LocalDateTime reportAt;

    /** 上报人 */
    private Long reporterId;

    /** 自动分类结果 */
    private String autoClassify;

    /** 匹配问题库 */
    private Long kbId;

    /** 责任单位 */
    private Long respOrgId;

    /** 处置流程标识 */
    private String processFlow;

    /** 关联告警 */
    private Long alarmId;

    /** reported/dispatched/handling/closed */
    private String status;

    /** 销号时间 */
    private LocalDateTime closeAt;

}
